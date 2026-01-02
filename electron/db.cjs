const { app } = require('electron');
const path = require('path');
// Import from the local generated folder (Fixes the "Cannot find module" error)
const { PrismaClient } = require('./prisma-client');

let prismaClient = null;

// 1. DETERMINE IF WE ARE IN DEV OR PROD
const isDev = process.env.NODE_ENV === 'development';

// 2. SET THE DATABASE PATH
const dbPath = isDev
  ? path.join(__dirname, '../prisma/ags.db')
  : path.join(process.resourcesPath, 'prisma/ags.db');

// 3. LAZY INIT FUNCTION (The Fix)
async function getPrisma() {
  if (prismaClient) return prismaClient;

  // Wait for Electron to be ready (Critical for packaged apps)
  if (!app.isReady()) {
    await app.whenReady();
  }

  prismaClient = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`,
      },
    },
    log: isDev ? ['query', 'error'] : ['error'],
  });

  return prismaClient;
}


async function addMedicine(data) {
  try {
    const prisma = await getPrisma();
    const medicine = await prisma.medicine.create({
      data: {
        name: data.name,
        manufacturer: data.manufacturer,
        minStockAlert: parseInt(data.minStockAlert) || 30,
      },
    });
    return { success: true, data: medicine };
  } catch (error) {
    console.error('Error adding medicine:', error);
    return { success: false, error: error.message };
  }
}

async function getMedicines() {
  try {
    // OLD WAY (Wrong): include: { batches: true }
    // NEW WAY: Just fetch the medicines, they already have the data (Rack, BatchNo, etc.)
    const prisma = await getPrisma();
    const medicines = await prisma.medicine.findMany({
      orderBy: { addedDate: 'desc' },
      // Optional: Include the parent group info if you need it
      include: { batch: true } 
    });
    return { success: true, data: medicines };
  } catch (error) {
    console.error('Error fetching medicines:', error);
    return { success: false, error: error.message };
  }
}

async function searchMedicines(query) {
  try {
    const prisma = await getPrisma();
    const medicines = await prisma.medicine.findMany({
      where: {
        OR: [
          { name: { contains: query } }, 
          { manufacturer: { contains: query } }
        ],
      },
      include: { batches: true },
    });
    return { success: true, data: medicines };
  } catch (error) {
    console.error('Error searching medicines:', error);
    return { success: false, error: error.message };
  }
}
async function getDashboardStats() {
  try {
    const prisma = await getPrisma();

    // 1. Total Net Sales & Bill Count
    const salesAgg = await prisma.invoice.aggregate({
      _sum: { finalAmount: true },
      _count: { id: true }
    });
    
    const totalNetSales = salesAgg._sum.finalAmount || 0;
    const billCount = salesAgg._count.id || 0;

    // 2. Total Expense (Inventory Cost)
    const batchAgg = await prisma.batch.aggregate({
      _sum: { billAmount: true }
    });
    const totalInventoryCost = batchAgg._sum.billAmount || 0;

    // 3. Calculate Profit & Misc
    const allSoldItems = await prisma.invoiceItem.findMany({
      include: {
        medicine: {
          select: { buyingRate: true }
        }
      }
    });

    let totalCOGS = 0;       
    let totalGrossSales = 0; 

    for (const item of allSoldItems) {
      const qty = item.quantity;
      const sellingPrice = item.price; 
      const buyingRate = item.medicine?.buyingRate || 0; 

      totalCOGS += (buyingRate * qty);
      totalGrossSales += (sellingPrice * qty);
    }

    const totalProfit = totalNetSales - totalCOGS;
    const totalMiscExpense = Math.max(0, totalGrossSales - totalNetSales);

    // 4. Low Stock Medicines
    const medicines = await prisma.medicine.findMany({
      include: { batch: true },
    });
    
    const lowStockItems = medicines.filter((med) => {
      return med.quantity <= 30;
    }).map(med => ({
      name: med.name,
      stock: med.quantity,
      batch: med.batchNumber,
      rack: med.rack,        
      alertLevel: 30
    }));

    // 5. Recent Invoices
    const recentInvoices = await prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        items: {
          include: {
            medicine: true 
          }
        }
      }
    });

    // 6. Total Medicines Count
    const totalMedicines = await prisma.medicine.count();

    // 7. Top Selling
    const topSellingGrouped = await prisma.invoiceItem.groupBy({
      by: ['medicineId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5, 
    });

    const topSellingDetails = await prisma.medicine.findMany({
      where: { id: { in: topSellingGrouped.map(item => item.medicineId) } }
    });

    const topSellingFinal = topSellingGrouped.map(group => {
      const med = topSellingDetails.find(m => m.id === group.medicineId);
      return {
        id: group.medicineId,
        name: med ? med.name : "Unknown",
        batch: med ? med.batchNumber : "-",
        count: group._sum.quantity,
        amount: med ? (med.sellingPrice * group._sum.quantity).toFixed(2) : "0"
      };
    });

    // 8. Sales Chart Data
    const salesRaw = await prisma.invoice.findMany({
      select: { createdAt: true, finalAmount: true },
      orderBy: { createdAt: 'asc' }
    });

    // 9. Company / Distributor Stats
    const batches = await prisma.batch.findMany({
      orderBy: { addedDate: 'desc' }, 
      // ✅ CHANGED: Include actual medicines instead of just count
      include: {
        medicines: true 
      }
    });

    const companyMap = {};

    batches.forEach(batch => {
      const dist = batch.distributor || "Unknown";
      if (!companyMap[dist]) {
        companyMap[dist] = { 
            name: dist, 
            totalBill: 0, 
            medicineCount: 0,
            history: []
        };
      }
      companyMap[dist].totalBill += (batch.billAmount || 0);
      companyMap[dist].medicineCount += batch.medicines.length;
      
      companyMap[dist].history.push({
          id: batch.id,
          date: batch.addedDate,
          amount: batch.billAmount || 0,
          itemsCount: batch.medicines.length,
          groupNo: batch.groupNumber,
          // ✅ ADDED: Full items list for the popup
          medicines: batch.medicines 
      });
    });

    const companyList = Object.values(companyMap).sort((a, b) => b.totalBill - a.totalBill);

    return {
      success: true,
      data: {
        totalSales: totalNetSales,
        billCount: billCount,
        totalProfit: totalProfit,
        totalExpense: totalInventoryCost,
        totalMisc: totalMiscExpense,
        lowStockCount: lowStockItems.length,
        lowStockList: lowStockItems,
        totalMedicines,
        topSelling: topSellingFinal,
        salesData: salesRaw,
        recentInvoices: recentInvoices,
        companyList: companyList 
      },
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { success: false, error: error.message };
  }
}
async function saveBatches(entryGroups) {
  const results = [];
  
  try {
    const prisma = await getPrisma();
    for (const group of entryGroups) {
      
      // PRE-PROCESS & VALIDATION LOOP
      for (const item of group.medicines) {
        // 1. NORMALIZE INPUTS
        const cleanBatchNo = item.batchNumber.trim().toUpperCase();
        const cleanName = item.name.trim(); 

        // 2. CHECK FOR DUPLICATES
        const existing = await prisma.medicine.findFirst({
          where: {
            name: { equals: cleanName },
            batchNumber: { equals: cleanBatchNo }
          }
        });

        if (existing) {
           return { 
            success: false, 
            error: `Batch "${cleanBatchNo}" for "${cleanName}" already exists!` 
          };
        }
      }

      // 3. SAVE TO DATABASE
      const newBatchGroup = await prisma.batch.create({
        data: {
          addedDate: new Date(group.batchDate),
          distributor: group.company, // ✅ Save Company Name
          billAmount: parseFloat(group.overallPrice) || 0, // ✅ Save Overall Price
          medicines: {
            create: group.medicines.map(item => {
              const cleanBatchNo = item.batchNumber.trim().toUpperCase();
              const cleanRack = item.rack.trim().toUpperCase();
              const cleanName = item.name.trim();
              
              const mrp = parseFloat(item.mrp);
              // Simple calculation for selling price if needed, or adjust as per requirement
              const sp = mrp - (mrp * 0.15); 
              
              return {
                name: cleanName,
                batchNumber: cleanBatchNo,
                rack: cleanRack,
                quantity: parseInt(item.quantity),
                mrp: mrp,
                buyingRate: parseFloat(item.buyingRate), // ✅ Save Buying Rate
                sellingPrice: parseFloat(sp.toFixed(2)),
                expiryDate: new Date(item.expiryDate),
                minStockAlert: 10
              };
            })
          }
        },
        include: { medicines: true }
      });
      results.push(newBatchGroup);
    }
    
    return { success: true, count: results.length };
  } catch (error) {
    console.error('Error saving batches:', error);
    if (error.code === 'P2002') {
       return { success: false, error: "Duplicate detected: A batch with this Name and ID already exists." };
    }
    return { success: false, error: error.message };
  }
}
async function updateMedicine(data) {
  try {
    const prisma = await getPrisma();
    const { id, ...updates } = data;
    
    // 1. Define exactly what can be updated
    const cleanData = {};
    const allowedFields = ['name', 'rack', 'batchNumber', 'quantity', 'mrp', 'sellingPrice', 'expiryDate'];

    // 2. Loop through allowed fields and add them if they exist
    allowedFields.forEach(field => {
      if (updates[field] !== undefined && updates[field] !== null && updates[field] !== '') {
        if (field === 'mrp' || field === 'sellingPrice') {
           cleanData[field] = parseFloat(updates[field]);
        } else if (field === 'quantity') {
           cleanData[field] = parseInt(updates[field]);
        } else if (field === 'expiryDate') {
           cleanData[field] = new Date(updates[field]);
        } else {
           cleanData[field] = updates[field];
        }
      }
    });

    // 3. Update only the cleaned data
    const updatedMedicine = await prisma.medicine.update({
      where: { id: parseInt(id) },
      data: cleanData,
    });
    
    return { success: true, data: updatedMedicine };
  } catch (error) {
    console.error('Error updating medicine:', error);
    return { success: false, error: error.message };
  }
}
async function getSettings() {
  try {
    const prisma = await getPrisma();
    // Fetch the first (and only) settings record
    const settings = await prisma.companySettings.findFirst({
      where: { id: 1 }
    });
    return { success: true, data: settings || {} };
  } catch (error) {
    console.error('Error fetching settings:', error);
    return { success: false, error: error.message };
  }
}

async function saveSettings(data) {
  try {
    const prisma = await getPrisma();
    // Remove ID to prevent overwriting issues
    const { id, ...settingsData } = data;

    // Upsert: Create if missing, Update if exists
    const saved = await prisma.companySettings.upsert({
      where: { id: 1 },
      update: settingsData,
      create: { ...settingsData, id: 1 }
    });
    
    return { success: true, data: saved };
  } catch (error) {
    console.error('Error saving settings:', error);
    return { success: false, error: error.message };
  }
}

async function createInvoice(data) {
  const { 
    customerName, 
    customerPhone, 
    doctorName, 
    items, 
    totalAmount, 
    finalAmount 
  } = data;

  try {
    const prisma = await getPrisma();
    // Use a transaction to ensure Invoice is created AND Stock is updated together
    const result = await prisma.$transaction(async (tx) => {
      
      // 1. Create the Invoice
      const newInvoice = await tx.invoice.create({
        data: {
          customerName,
          customerPhone,
          doctorName, // Saving the doctor name
          totalAmount,
          finalAmount,
          items: {
            create: items.map(item => ({
              medicineId: item.id, // Assuming item.id is the medicine's unique ID
              quantity: item.billQty,
              price: item.sellingPrice
            }))
          }
        }
      });

      // 2. Update Stock (Reduce Quantity for each medicine)
      for (const item of items) {
        await tx.medicine.update({
          where: { id: item.id },
          data: {
            quantity: {
              decrement: item.billQty
            }
          }
        });
      }

      return newInvoice;
    });

    return { success: true, data: result };

  } catch (error) {
    console.error('Error creating invoice:', error);
    return { success: false, error: error.message };
  }
}
module.exports = {
  addMedicine,
  getMedicines,
  searchMedicines,
  getDashboardStats,
  saveBatches,
  updateMedicine,
  getSettings,
  saveSettings,
  createInvoice
};