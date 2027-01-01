/* ==========================================================================
   Vehicle Management - Enterprise Data Store v4.0 ULTRA
   Complete Fleet Management System with Advanced Features
   ========================================================================== */
const S = (function(){
  const STORAGE_KEY = 'albowry_vehicle_db_v1';
  
  // ==========================================================================
  // ENTERPRISE DATABASE STRUCTURE
  // ==========================================================================
  const defaultDB = {
    meta: { 
      createdAt: new Date().toISOString(), 
      updatedAt: new Date().toISOString(), 
      version: '4.0',
      appVersion: 'Enterprise Ultra Edition',
      lastBackup: null,
      totalRecords: 0
    },
    
    settings: {
      companyName: 'Al Bowry Carpentry L.L.C.SP',
      companyAddress: 'P.O. Box 12345, Industrial Area, Sharjah, UAE',
      companyPhone: '+971-6-5341234',
      companyEmail: 'info@albowry.ae',
      companyWebsite: 'www.albowry.ae',
      trnNumber: '100123456700003',
      currency: 'AED',
      currencySymbol: 'د.إ',
      vatRate: 5,
      fiscalYearStart: '01-01',
      timezone: 'Asia/Dubai',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      language: 'en',
      
      security: { 
        passwordHash: hashPw('albowry123'), 
        passwordChanged: false,
        twoFactorEnabled: false,
        sessionTimeout: 30,
        maxLoginAttempts: 5,
        lockoutDuration: 15
      },
      
      firebase: { 
        enabled: false, 
        projectId: '', 
        apiKey: '',
        lastSync: null,
        syncInterval: 5
      },
      
      notifications: {
        insuranceExpiry: 30,
        registrationExpiry: 30,
        maintenanceReminder: 7,
        licenseExpiry: 60,
        lowFuelAlert: true,
        paymentDue: 7,
        tripCompletion: true,
        emailNotifications: false,
        smsNotifications: false
      },
      
      appearance: {
        theme: 'light',
        primaryColor: '#1D6FD0',
        secondaryColor: '#C6A15B',
        fontSize: 'medium',
        compactMode: false
      },
      
      automation: {
        autoInvoice: false,
        autoBackup: true,
        backupFrequency: 'daily',
        autoSync: true
      }
    },
    
    // ==========================================================================
    // MASTER DATA - SUPPLIERS
    // ==========================================================================
    suppliers: [
      { 
        id: 'SUP-001', 
        name: 'WAQAS TRANSPORT', 
        contact: 'Mr. Waqas Ahmed',
        designation: 'Operations Manager',
        phone: '+971-50-1234567', 
        mobile: '+971-55-1234567',
        email: 'waqas@waqastransport.ae', 
        website: 'www.waqastransport.ae',
        address: 'Industrial Area 6, Sharjah, UAE',
        poBox: 'P.O. Box 12345',
        trn: '100123456700001',
        bankName: 'Emirates NBD',
        accountNo: '1234567890',
        iban: 'AE070331234567890123456',
        specialties: ['Trucks', 'Pickups', 'Heavy Vehicles'],
        serviceAreas: ['Dubai', 'Sharjah', 'Ajman'],
        notes: 'Reliable for Dubai-Sharjah routes. 24/7 service available.', 
        rating: 5,
        totalTrips: 156,
        totalAmount: 234500,
        pendingAmount: 0,
        averageRating: 4.8,
        responseTime: '30 mins',
        onTimeDelivery: 98,
        status: 'Active',
        contractStart: '2023-01-01',
        contractEnd: '2025-12-31',
        paymentTerms: 'Net 30',
        creditLimit: 50000,
        documents: [],
        createdAt: '2023-01-15T08:00:00.000Z'
      },
      { 
        id: 'SUP-002', 
        name: 'AL SAQR TRANSPORT', 
        contact: 'Mr. Ahmed Al Saqr',
        designation: 'General Manager',
        phone: '+971-55-9876543', 
        mobile: '+971-50-9876543',
        email: 'ahmed@alsaqrtransport.ae',
        website: 'www.alsaqrtransport.ae',
        address: 'Al Quoz Industrial Area 3, Dubai, UAE',
        poBox: 'P.O. Box 54321',
        trn: '100123456700002',
        bankName: 'Abu Dhabi Commercial Bank',
        accountNo: '9876543210',
        iban: 'AE070339876543210987654',
        specialties: ['Heavy Vehicles', 'Cranes', 'Low Bed Trailers'],
        serviceAreas: ['All Emirates'],
        notes: 'Specializes in heavy equipment transport. ISO certified.', 
        rating: 4,
        totalTrips: 89,
        totalAmount: 178900,
        pendingAmount: 12500,
        averageRating: 4.5,
        responseTime: '45 mins',
        onTimeDelivery: 95,
        status: 'Active',
        contractStart: '2023-03-01',
        contractEnd: '2025-02-28',
        paymentTerms: 'Net 45',
        creditLimit: 75000,
        documents: [],
        createdAt: '2023-03-20T10:00:00.000Z'
      },
      { 
        id: 'SUP-003', 
        name: 'EMIRATES RENTAL', 
        contact: 'Mr. Khalid Hassan',
        designation: 'Sales Director',
        phone: '+971-52-5551234', 
        mobile: '+971-56-5551234',
        email: 'khalid@emiratesrental.ae',
        website: 'www.emiratesrental.ae',
        address: 'Al Nahda, Sharjah, UAE',
        poBox: 'P.O. Box 67890',
        trn: '100123456700003',
        bankName: 'Mashreq Bank',
        accountNo: '5678901234',
        iban: 'AE070335678901234567890',
        specialties: ['Forklifts', 'Equipment Rental', 'Boom Lifts'],
        serviceAreas: ['Sharjah', 'Dubai', 'Ajman'],
        notes: 'Best for forklift rentals. Well-maintained equipment.', 
        rating: 5,
        totalTrips: 67,
        totalAmount: 145600,
        pendingAmount: 0,
        averageRating: 4.9,
        responseTime: '20 mins',
        onTimeDelivery: 99,
        status: 'Active',
        contractStart: '2023-02-15',
        contractEnd: '2026-02-14',
        paymentTerms: 'Net 15',
        creditLimit: 40000,
        documents: [],
        createdAt: '2023-02-15T09:00:00.000Z'
      },
      { 
        id: 'SUP-004', 
        name: 'GULF LOGISTICS', 
        contact: 'Mr. Omar Ali',
        designation: 'Fleet Manager',
        phone: '+971-54-7778888', 
        mobile: '+971-58-7778888',
        email: 'omar@gulflogistics.ae',
        website: 'www.gulflogistics.ae',
        address: 'Jebel Ali Free Zone, Dubai, UAE',
        poBox: 'P.O. Box 11111',
        trn: '100123456700004',
        bankName: 'Dubai Islamic Bank',
        accountNo: '1111222233',
        iban: 'AE070331111222233334444',
        specialties: ['Container Transport', 'Port Services', 'Warehousing'],
        serviceAreas: ['Dubai', 'Abu Dhabi'],
        notes: 'Specializes in port logistics and container transport.', 
        rating: 4,
        totalTrips: 45,
        totalAmount: 98700,
        pendingAmount: 8900,
        averageRating: 4.3,
        responseTime: '60 mins',
        onTimeDelivery: 92,
        status: 'Active',
        contractStart: '2023-06-01',
        contractEnd: '2025-05-31',
        paymentTerms: 'Net 30',
        creditLimit: 60000,
        documents: [],
        createdAt: '2023-06-01T11:00:00.000Z'
      }
    ],
    
    // ==========================================================================
    // MASTER DATA - DRIVERS
    // ==========================================================================
    drivers: [
      {
        id: 'DRV-001',
        name: 'Muhammad Ali Khan',
        firstName: 'Muhammad',
        lastName: 'Ali Khan',
        license: 'DL-123456',
        licenseType: 'Heavy Vehicle',
        licenseExpiry: '2025-12-31',
        licenseIssuedBy: 'RTA Dubai',
        phone: '+971-50-1111111',
        altPhone: '+971-55-1111111',
        email: 'ali.khan@albowry.ae',
        emiratesId: '784-1990-1234567-1',
        passport: 'AB1234567',
        passportExpiry: '2028-06-30',
        nationality: 'Pakistani',
        dateOfBirth: '1990-05-15',
        bloodGroup: 'O+',
        address: 'Al Nahda, Sharjah',
        emergencyContact: 'Fatima Khan',
        emergencyPhone: '+92-300-1234567',
        emergencyRelation: 'Wife',
        joinDate: '2023-01-15',
        probationEnd: '2023-04-15',
        contractEnd: '2026-01-14',
        salary: 3500,
        allowances: 500,
        deductions: 200,
        netSalary: 3800,
        bankName: 'Emirates NBD',
        accountNo: '1234567890',
        status: 'Active',
        rating: 4.8,
        totalTrips: 145,
        completedTrips: 142,
        cancelledTrips: 3,
        totalDistance: 45600,
        totalHours: 1250,
        accidents: 0,
        violations: 1,
        awards: ['Best Driver Q2 2023', 'Safety Champion 2023'],
        certifications: ['Defensive Driving', 'First Aid', 'Fire Safety'],
        languages: ['Urdu', 'English', 'Basic Arabic'],
        assignedVehicle: 'VH-001',
        assignedVehiclePlate: 'A 12345',
        performance: {
          punctuality: 98,
          safety: 99,
          customerService: 95,
          vehicleMaintenance: 97
        },
        leaves: {
          annual: 30,
          used: 12,
          remaining: 18,
          sick: 10,
          sickUsed: 2
        },
        notes: 'Experienced driver with excellent safety record. Speaks multiple languages.',
        photo: null,
        documents: [
          { type: 'License', expiry: '2025-12-31' },
          { type: 'Emirates ID', expiry: '2026-05-15' },
          { type: 'Passport', expiry: '2028-06-30' }
        ],
        createdAt: '2023-01-15T08:00:00.000Z',
        lastActive: '2024-01-01T18:30:00.000Z'
      },
      {
        id: 'DRV-002',
        name: 'Ahmed Hassan Mohamed',
        firstName: 'Ahmed',
        lastName: 'Hassan Mohamed',
        license: 'DL-789012',
        licenseType: 'Heavy Vehicle',
        licenseExpiry: '2025-11-30',
        licenseIssuedBy: 'RTA Sharjah',
        phone: '+971-55-2222222',
        altPhone: '+971-50-2222222',
        email: 'ahmed.hassan@albowry.ae',
        emiratesId: '784-1988-7654321-1',
        passport: 'CD9876543',
        passportExpiry: '2027-09-15',
        nationality: 'Egyptian',
        dateOfBirth: '1988-08-22',
        bloodGroup: 'A+',
        address: 'Al Qusais, Dubai',
        emergencyContact: 'Mariam Hassan',
        emergencyPhone: '+20-100-9876543',
        emergencyRelation: 'Sister',
        joinDate: '2023-03-20',
        probationEnd: '2023-06-20',
        contractEnd: '2026-03-19',
        salary: 3200,
        allowances: 400,
        deductions: 150,
        netSalary: 3450,
        bankName: 'Abu Dhabi Commercial Bank',
        accountNo: '9876543210',
        status: 'Active',
        rating: 4.5,
        totalTrips: 132,
        completedTrips: 128,
        cancelledTrips: 4,
        totalDistance: 38900,
        totalHours: 1080,
        accidents: 0,
        violations: 2,
        awards: ['Employee of Month - August 2023'],
        certifications: ['Defensive Driving', 'Heavy Vehicle Operation'],
        languages: ['Arabic', 'English'],
        assignedVehicle: 'VH-002',
        assignedVehiclePlate: 'B 67890',
        performance: {
          punctuality: 95,
          safety: 96,
          customerService: 92,
          vehicleMaintenance: 94
        },
        leaves: {
          annual: 30,
          used: 8,
          remaining: 22,
          sick: 10,
          sickUsed: 1
        },
        notes: 'Good for long routes. Knows all Emirates well.',
        photo: null,
        documents: [
          { type: 'License', expiry: '2025-11-30' },
          { type: 'Emirates ID', expiry: '2026-08-22' },
          { type: 'Passport', expiry: '2027-09-15' }
        ],
        createdAt: '2023-03-20T09:00:00.000Z',
        lastActive: '2024-01-01T17:45:00.000Z'
      },
      {
        id: 'DRV-003',
        name: 'Rajesh Kumar',
        firstName: 'Rajesh',
        lastName: 'Kumar',
        license: 'DL-345678',
        licenseType: 'Light Vehicle',
        licenseExpiry: '2026-03-15',
        licenseIssuedBy: 'RTA Dubai',
        phone: '+971-52-3333333',
        altPhone: '+971-56-3333333',
        email: 'rajesh.kumar@albowry.ae',
        emiratesId: '784-1992-3456789-1',
        passport: 'EF2345678',
        passportExpiry: '2029-01-10',
        nationality: 'Indian',
        dateOfBirth: '1992-11-08',
        bloodGroup: 'B+',
        address: 'Sonapur, Dubai',
        emergencyContact: 'Priya Kumar',
        emergencyPhone: '+91-98765-43210',
        emergencyRelation: 'Wife',
        joinDate: '2023-05-10',
        probationEnd: '2023-08-10',
        contractEnd: '2026-05-09',
        salary: 2800,
        allowances: 300,
        deductions: 100,
        netSalary: 3000,
        bankName: 'Mashreq Bank',
        accountNo: '5678901234',
        status: 'Active',
        rating: 4.7,
        totalTrips: 98,
        completedTrips: 96,
        cancelledTrips: 2,
        totalDistance: 28500,
        totalHours: 820,
        accidents: 0,
        violations: 0,
        awards: ['Clean Driving Record 2023'],
        certifications: ['Defensive Driving', 'Customer Service'],
        languages: ['Hindi', 'English', 'Basic Arabic'],
        assignedVehicle: 'VH-003',
        assignedVehiclePlate: 'C 11111',
        performance: {
          punctuality: 97,
          safety: 98,
          customerService: 96,
          vehicleMaintenance: 95
        },
        leaves: {
          annual: 30,
          used: 5,
          remaining: 25,
          sick: 10,
          sickUsed: 0
        },
        notes: 'Very punctual and reliable. Good with customers.',
        photo: null,
        documents: [
          { type: 'License', expiry: '2026-03-15' },
          { type: 'Emirates ID', expiry: '2027-11-08' },
          { type: 'Passport', expiry: '2029-01-10' }
        ],
        createdAt: '2023-05-10T10:00:00.000Z',
        lastActive: '2024-01-01T16:20:00.000Z'
      }
    ],
    
    // ==========================================================================
    // MASTER DATA - CUSTOMERS
    // ==========================================================================
    customers: [
      {
        id: 'CUS-001',
        name: 'ABC Construction LLC',
        tradeName: 'ABC Construction',
        legalName: 'ABC Construction Limited Liability Company',
        contact: 'Mr. John Smith',
        designation: 'Procurement Manager',
        phone: '+971-4-1234567',
        mobile: '+971-50-1234567',
        fax: '+971-4-1234568',
        email: 'john.smith@abcconstruction.ae',
        website: 'www.abcconstruction.ae',
        address: 'Business Bay, Dubai, UAE',
        poBox: 'P.O. Box 23456',
        emirate: 'Dubai',
        trn: '100234567890123',
        commercialLicense: 'CN-1234567',
        licenseExpiry: '2025-12-31',
        industry: 'Construction',
        companySize: 'Large',
        employees: 500,
        annualRevenue: '50M+',
        totalTrips: 156,
        totalAmount: 456789,
        paidAmount: 444789,
        pendingAmount: 12000,
        averageTripValue: 2928,
        lastTripDate: '2024-01-01',
        firstTripDate: '2023-02-15',
        paymentTerms: 'Net 30',
        creditLimit: 100000,
        creditUsed: 12000,
        paymentHistory: 'Excellent',
        daysAveragePayment: 28,
        status: 'Active',
        priority: 'High',
        accountManager: 'Sales Team',
        notes: 'Premium client. Regular monthly requirements. Pays on time.',
        projects: ['Marina Tower', 'Downtown Plaza', 'JVC Complex'],
        preferredVehicleTypes: ['10-Ton Truck', '7-Ton Truck'],
        preferredSuppliers: ['SUP-001', 'SUP-002'],
        specialRequirements: 'Delivery before 10 AM preferred',
        documents: [],
        contacts: [
          { name: 'John Smith', role: 'Procurement Manager', phone: '+971-50-1234567', email: 'john.smith@abcconstruction.ae', primary: true },
          { name: 'Sarah Johnson', role: 'Accounts', phone: '+971-55-2345678', email: 'accounts@abcconstruction.ae', primary: false }
        ],
        rating: 5,
        feedback: [
          { date: '2023-12-15', rating: 5, comment: 'Excellent service' },
          { date: '2023-11-20', rating: 5, comment: 'Very professional' }
        ],
        createdAt: '2023-02-15T09:00:00.000Z',
        lastUpdated: '2024-01-01T10:00:00.000Z'
      },
      {
        id: 'CUS-002',
        name: 'XYZ Trading FZE',
        tradeName: 'XYZ Trading',
        legalName: 'XYZ Trading Free Zone Establishment',
        contact: 'Mr. Ahmed Al Mansoori',
        designation: 'Operations Director',
        phone: '+971-6-9876543',
        mobile: '+971-55-9876543',
        fax: '+971-6-9876544',
        email: 'ahmed@xyztrading.ae',
        website: 'www.xyztrading.ae',
        address: 'Industrial Area, Sharjah, UAE',
        poBox: 'P.O. Box 34567',
        emirate: 'Sharjah',
        trn: '100345678901234',
        commercialLicense: 'CN-7654321',
        licenseExpiry: '2025-06-30',
        industry: 'Trading',
        companySize: 'Medium',
        employees: 150,
        annualRevenue: '20M-50M',
        totalTrips: 89,
        totalAmount: 267890,
        paidAmount: 259890,
        pendingAmount: 8000,
        averageTripValue: 3010,
        lastTripDate: '2023-12-28',
        firstTripDate: '2023-04-10',
        paymentTerms: 'Net 45',
        creditLimit: 75000,
        creditUsed: 8000,
        paymentHistory: 'Good',
        daysAveragePayment: 42,
        status: 'Active',
        priority: 'Medium',
        accountManager: 'Sales Team',
        notes: 'Regular customer. Good payment history.',
        projects: ['Warehouse Expansion', 'Office Renovation'],
        preferredVehicleTypes: ['3-Ton Pickup', '7-Ton Truck'],
        preferredSuppliers: ['SUP-001', 'SUP-003'],
        specialRequirements: 'Weekend delivery available',
        documents: [],
        contacts: [
          { name: 'Ahmed Al Mansoori', role: 'Operations Director', phone: '+971-55-9876543', email: 'ahmed@xyztrading.ae', primary: true }
        ],
        rating: 4,
        feedback: [
          { date: '2023-12-10', rating: 4, comment: 'Good service' }
        ],
        createdAt: '2023-04-10T11:00:00.000Z',
        lastUpdated: '2023-12-28T15:00:00.000Z'
      },
      {
        id: 'CUS-003',
        name: 'Dubai Furniture Manufacturing',
        tradeName: 'Dubai Furniture',
        legalName: 'Dubai Furniture Manufacturing LLC',
        contact: 'Mr. Rashid Khan',
        designation: 'Logistics Manager',
        phone: '+971-4-5551234',
        mobile: '+971-52-5551234',
        fax: '+971-4-5551235',
        email: 'rashid@dubaifurniture.ae',
        website: 'www.dubaifurniture.ae',
        address: 'Al Quoz Industrial Area 4, Dubai, UAE',
        poBox: 'P.O. Box 45678',
        emirate: 'Dubai',
        trn: '100456789012345',
        commercialLicense: 'CN-2345678',
        licenseExpiry: '2026-03-31',
        industry: 'Manufacturing',
        companySize: 'Large',
        employees: 300,
        annualRevenue: '30M-50M',
        totalTrips: 234,
        totalAmount: 678900,
        paidAmount: 678900,
        pendingAmount: 0,
        averageTripValue: 2901,
        lastTripDate: '2024-01-02',
        firstTripDate: '2023-01-20',
        paymentTerms: 'Net 15',
        creditLimit: 50000,
        creditUsed: 0,
        paymentHistory: 'Excellent',
        daysAveragePayment: 12,
        status: 'Active',
        priority: 'High',
        accountManager: 'Key Accounts',
        notes: 'One of our oldest and best customers. Always pays early.',
        projects: ['Furniture Delivery - Ongoing'],
        preferredVehicleTypes: ['3-Ton Pickup 16 FEET', '7-Ton Truck'],
        preferredSuppliers: ['SUP-001'],
        specialRequirements: 'Careful handling required. Fragile items.',
        documents: [],
        contacts: [
          { name: 'Rashid Khan', role: 'Logistics Manager', phone: '+971-52-5551234', email: 'rashid@dubaifurniture.ae', primary: true },
          { name: 'Fatima Ali', role: 'Warehouse Supervisor', phone: '+971-56-5551234', email: 'warehouse@dubaifurniture.ae', primary: false }
        ],
        rating: 5,
        feedback: [
          { date: '2024-01-02', rating: 5, comment: 'Always on time' },
          { date: '2023-12-20', rating: 5, comment: 'Excellent service' }
        ],
        createdAt: '2023-01-20T08:30:00.000Z',
        lastUpdated: '2024-01-02T09:00:00.000Z'
      }
    ],
    
    // ==========================================================================
    // MASTER DATA - VEHICLE TYPES
    // ==========================================================================
    vehicleTypes: [
      { id: 'VT-001', name: '3-Ton Pickup 16 FEET', category: 'Pickup', capacity: 3000, length: 16, width: 7, height: 6, baseRate: 350 },
      { id: 'VT-002', name: '7-Ton Truck', category: 'Truck', capacity: 7000, length: 20, width: 8, height: 8, baseRate: 550 },
      { id: 'VT-003', name: '10-Ton Truck', category: 'Truck', capacity: 10000, length: 24, width: 8, height: 9, baseRate: 750 },
      { id: 'VT-004', name: '3-Ton Pickup 14 FEET', category: 'Pickup', capacity: 3000, length: 14, width: 7, height: 6, baseRate: 300 },
      { id: 'VT-005', name: 'Flatbed Trailer', category: 'Trailer', capacity: 20000, length: 40, width: 8, height: 0, baseRate: 1200 },
      { id: 'VT-006', name: 'Refrigerated Truck', category: 'Specialty', capacity: 8000, length: 22, width: 8, height: 8, baseRate: 900 },
      { id: 'VT-007', name: '1.5-Ton Pickup', category: 'Pickup', capacity: 1500, length: 12, width: 6, height: 5, baseRate: 250 },
      { id: 'VT-008', name: 'Container Truck 20ft', category: 'Container', capacity: 15000, length: 20, width: 8, height: 8.5, baseRate: 1000 },
      { id: 'VT-009', name: 'Container Truck 40ft', category: 'Container', capacity: 25000, length: 40, width: 8, height: 8.5, baseRate: 1500 },
      { id: 'VT-010', name: 'Low Bed Trailer', category: 'Trailer', capacity: 30000, length: 45, width: 9, height: 0, baseRate: 1800 },
      { id: 'VT-011', name: 'Water Tanker', category: 'Tanker', capacity: 10000, length: 22, width: 8, height: 8, baseRate: 800 },
      { id: 'VT-012', name: 'Fuel Tanker', category: 'Tanker', capacity: 15000, length: 24, width: 8, height: 8, baseRate: 1100 }
    ],
    
    // ==========================================================================
    // MASTER DATA - FORKLIFT TYPES
    // ==========================================================================
    forkliftTypes: [
      { id: 'FT-001', name: '3-Ton Forklift', capacity: 3000, liftHeight: 4, baseRate: 400 },
      { id: 'FT-002', name: '5-Ton Forklift', capacity: 5000, liftHeight: 5, baseRate: 550 },
      { id: 'FT-003', name: '7-Ton Forklift', capacity: 7000, liftHeight: 6, baseRate: 700 },
      { id: 'FT-004', name: '10-Ton Forklift', capacity: 10000, liftHeight: 7, baseRate: 900 },
      { id: 'FT-005', name: 'Reach Stacker', capacity: 45000, liftHeight: 15, baseRate: 2500 },
      { id: 'FT-006', name: 'Telescopic Handler', capacity: 4000, liftHeight: 17, baseRate: 1200 },
      { id: 'FT-007', name: 'Pallet Jack', capacity: 2500, liftHeight: 0.2, baseRate: 150 },
      { id: 'FT-008', name: 'Boom Lift', capacity: 500, liftHeight: 20, baseRate: 800 }
    ],
    
    // ==========================================================================
    // MASTER DATA - RATES & PAYMENT
    // ==========================================================================
    rateBases: [
      { id: 'RB-001', name: 'Per Trip', description: 'Fixed rate per trip' },
      { id: 'RB-002', name: 'Per Hour', description: 'Hourly rate' },
      { id: 'RB-003', name: 'Per Day', description: 'Daily rate (8 hours)' },
      { id: 'RB-004', name: 'Per Week', description: 'Weekly rate (6 days)' },
      { id: 'RB-005', name: 'Per Month', description: 'Monthly rate (26 days)' },
      { id: 'RB-006', name: 'Lump Sum', description: 'Custom negotiated rate' },
      { id: 'RB-007', name: 'Per KM', description: 'Rate per kilometer' }
    ],
    
    paymentStatuses: [
      { id: 'PS-001', name: 'Unpaid', color: 'warning' },
      { id: 'PS-002', name: 'Paid', color: 'success' },
      { id: 'PS-003', name: 'Partial', color: 'info' },
      { id: 'PS-004', name: 'Pending Invoice', color: 'secondary' },
      { id: 'PS-005', name: 'Overdue', color: 'danger' },
      { id: 'PS-006', name: 'Cancelled', color: 'secondary' }
    ],
    
    paymentMethods: [
      { id: 'PM-001', name: 'Cash', icon: '💵' },
      { id: 'PM-002', name: 'Bank Transfer', icon: '🏦' },
      { id: 'PM-003', name: 'Cheque', icon: '📝' },
      { id: 'PM-004', name: 'Credit Card', icon: '💳' },
      { id: 'PM-005', name: 'Online Payment', icon: '🌐' },
      { id: 'PM-006', name: 'Mobile Wallet', icon: '📱' }
    ],
    
    // ==========================================================================
    // MASTER DATA - LOCATIONS
    // ==========================================================================
    emirates: [
      { id: 'EM-001', name: 'Dubai', code: 'DXB', capital: 'Dubai' },
      { id: 'EM-002', name: 'Sharjah', code: 'SHJ', capital: 'Sharjah' },
      { id: 'EM-003', name: 'Abu Dhabi', code: 'AUH', capital: 'Abu Dhabi' },
      { id: 'EM-004', name: 'Ajman', code: 'AJM', capital: 'Ajman' },
      { id: 'EM-005', name: 'RAK', code: 'RAK', capital: 'Ras Al Khaimah' },
      { id: 'EM-006', name: 'Fujairah', code: 'FUJ', capital: 'Fujairah' },
      { id: 'EM-007', name: 'UAQ', code: 'UAQ', capital: 'Umm Al Quwain' }
    ],
    
    routes: [
      { id: 'RT-001', name: 'Dubai - Sharjah', from: 'Dubai', to: 'Sharjah', distance: 30, estimatedTime: 45, toll: 20, fuelCost: 25 },
      { id: 'RT-002', name: 'Sharjah - Abu Dhabi', from: 'Sharjah', to: 'Abu Dhabi', distance: 170, estimatedTime: 120, toll: 0, fuelCost: 140 },
      { id: 'RT-003', name: 'Dubai - Abu Dhabi', from: 'Dubai', to: 'Abu Dhabi', distance: 140, estimatedTime: 90, toll: 20, fuelCost: 115 },
      { id: 'RT-004', name: 'Sharjah - Ajman', from: 'Sharjah', to: 'Ajman', distance: 15, estimatedTime: 20, toll: 0, fuelCost: 12 },
      { id: 'RT-005', name: 'Dubai - Ajman', from: 'Dubai', to: 'Ajman', distance: 40, estimatedTime: 50, toll: 20, fuelCost: 33 },
      { id: 'RT-006', name: 'Sharjah - RAK', from: 'Sharjah', to: 'RAK', distance: 100, estimatedTime: 75, toll: 0, fuelCost: 82 },
      { id: 'RT-007', name: 'Dubai - RAK', from: 'Dubai', to: 'RAK', distance: 110, estimatedTime: 80, toll: 20, fuelCost: 90 }
    ],
    
    // ==========================================================================
    // TRANSACTIONAL DATA
    // ==========================================================================
    trips: [],
    forklifts: [],
    vehicles: [],
    
    // ==========================================================================
    // NEW ENTERPRISE MODULES
    // ==========================================================================
    fuelRecords: [],
    maintenanceRecords: [],
    maintenanceSchedules: [],
    insuranceRecords: [],
    registrationRecords: [],
    documents: [],
    invoices: [],
    payments: [],
    expenses: [],
    auditLogs: [],
    notifications: [],
    reports: [],
    backups: [],
    
    // ==========================================================================
    // ANALYTICS & METRICS
    // ==========================================================================
    analytics: {
      dailyStats: [],
      weeklyStats: [],
      monthlyStats: [],
      yearlyStats: [],
      vehicleUtilization: [],
      driverPerformance: [],
      customerAnalytics: [],
      revenueForecast: [],
      expenseTrends: []
    },
    
    // ==========================================================================
    // AUTOMATION RULES
    // ==========================================================================
    automationRules: [
      {
        id: 'AR-001',
        name: 'Auto-generate Invoice',
        trigger: 'Trip Completed',
        action: 'Generate Invoice',
        enabled: false,
        conditions: []
      },
      {
        id: 'AR-002',
        name: 'Maintenance Reminder',
        trigger: '7 days before due',
        action: 'Send Notification',
        enabled: true,
        conditions: []
      },
      {
        id: 'AR-003',
        name: 'Insurance Expiry Alert',
        trigger: '30 days before expiry',
        action: 'Send Notification',
        enabled: true,
        conditions: []
      }
    ],
    
    // ==========================================================================
    // USER PREFERENCES
    // ==========================================================================
    userPreferences: {
      defaultView: 'dashboard',
      itemsPerPage: 25,
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      currency: 'AED',
      language: 'en',
      notifications: true,
      emailAlerts: false,
      smsAlerts: false
    }
  };

  let DB = null;

  // ==========================================================================
  // UTILITY FUNCTIONS
  // ==========================================================================
  function hashPw(pw) {
    let h = 0;
    for (let i = 0; i < pw.length; i++) {
      h = ((h << 5) - h) + pw.charCodeAt(i);
      h |= 0;
    }
    return String(h);
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  function getCurrentTimestamp() {
    return new Date().toISOString();
  }

  // ==========================================================================
  // DATA PERSISTENCE
  // ==========================================================================
  function load() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      DB = data ? JSON.parse(data) : JSON.parse(JSON.stringify(defaultDB));
      
      // Ensure all new fields exist
      Object.keys(defaultDB).forEach(key => {
        if (!DB[key]) {
          DB[key] = defaultDB[key];
        }
      });
      
      // Migrate old data structure if needed
      migrateData();
      
    } catch (e) {
      console.error('Load error:', e);
      DB = JSON.parse(JSON.stringify(defaultDB));
    }
  }

  function migrateData() {
    // Migrate suppliers from old format
    if (DB.suppliers && DB.suppliers.length > 0 && !DB.suppliers[0].specialties) {
      DB.suppliers = DB.suppliers.map(s => ({
        ...defaultDB.suppliers[0],
        ...s
      }));
    }
    
    // Migrate drivers from old format
    if (DB.drivers && DB.drivers.length > 0 && !DB.drivers[0].performance) {
      DB.drivers = DB.drivers.map(d => ({
        ...defaultDB.drivers[0],
        ...d
      }));
    }
    
    // Migrate customers from old format
    if (DB.customers && DB.customers.length > 0 && !DB.customers[0].contacts) {
      DB.customers = DB.customers.map(c => ({
        ...defaultDB.customers[0],
        ...c
      }));
    }
  }

  function save() {
    DB.meta.updatedAt = getCurrentTimestamp();
    DB.meta.totalRecords = calculateTotalRecords();
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
    } catch (e) {
      console.error('Save error:', e);
      UI.toast('Error saving data. Storage might be full.', 'error');
    }
    
    addAuditLog('DATA_UPDATE', 'Database updated');
    
    if (DB.settings.firebase && DB.settings.firebase.enabled) {
      syncToFirebase();
    }
    
    if (window.parent && window.parent.syncToCloud) {
      window.parent.syncToCloud('vehicle');
    }
  }

  function calculateTotalRecords() {
    return DB.trips.length + 
           DB.vehicles.length + 
           DB.drivers.length + 
           DB.customers.length + 
           DB.suppliers.length +
           DB.fuelRecords.length +
           DB.maintenanceRecords.length +
           DB.invoices.length;
  }

  // ==========================================================================
  // FIREBASE SYNC
  // ==========================================================================
  function syncToFirebase() {
    if (!window.firebase || !DB.settings.firebase.enabled) return;
    
    try {
      const db = window.firebase.firestore();
      const userId = window.firebase.auth().currentUser?.uid;
      if (!userId) return;
      
      db.collection('users').doc(userId).collection('vehicle_data').doc('main').set({
        ...DB,
        lastSynced: getCurrentTimestamp()
      }, { merge: true }).then(() => {
        console.log('Synced to Firebase');
        DB.settings.firebase.lastSync = getCurrentTimestamp();
      }).catch(err => {
        console.error('Firebase sync error:', err);
      });
    } catch (err) {
      console.error('Firebase not available:', err);
    }
  }

  function loadFromFirebase(callback) {
    if (!window.firebase || !DB.settings.firebase.enabled) {
      if (callback) callback();
      return;
    }
    
    try {
      const db = window.firebase.firestore();
      const userId = window.firebase.auth().currentUser?.uid;
      if (!userId) {
        if (callback) callback();
        return;
      }
      
      db.collection('users').doc(userId).collection('vehicle_data').doc('main').get()
        .then(doc => {
          if (doc.exists) {
            const cloudData = doc.data();
            Object.assign(DB, cloudData);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DB));
            console.log('Loaded from Firebase');
          }
          if (callback) callback();
        })
        .catch(err => {
          console.error('Firebase load error:', err);
          if (callback) callback();
        });
    } catch (err) {
      console.error('Firebase not available:', err);
      if (callback) callback();
    }
  }

  function configureFirebase(apiKey, projectId, callback) {
    if (!window.firebase) {
      UI.toast('Firebase SDK not loaded', 'error');
      if (callback) callback(false);
      return;
    }

    try {
      const firebaseConfig = {
        apiKey: apiKey,
        authDomain: `${projectId}.firebaseapp.com`,
        projectId: projectId,
        storageBucket: `${projectId}.appspot.com`,
        messagingSenderId: '',
        appId: ''
      };

      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
      }

      window.firebase.auth().onAuthStateChanged(user => {
        if (user) {
          DB.settings.firebase.enabled = true;
          DB.settings.firebase.apiKey = apiKey;
          DB.settings.firebase.projectId = projectId;
          save();
          loadFromFirebase(() => {
            UI.toast('Firebase connected successfully!', 'success');
            if (callback) callback(true);
          });
        }
      });

      window.firebase.auth().signInAnonymously().catch(err => {
        console.error('Firebase auth error:', err);
        UI.toast('Firebase authentication failed', 'error');
        if (callback) callback(false);
      });

    } catch (err) {
      console.error('Firebase configuration error:', err);
      UI.toast('Firebase configuration failed: ' + err.message, 'error');
      if (callback) callback(false);
    }
  }

  // ==========================================================================
  // AUTHENTICATION
  // ==========================================================================
  function get() { return DB; }

  function checkPassword(pw) {
    const sec = DB.settings.security;
    return !!sec.passwordHash && hashPw(pw || '') === sec.passwordHash;
  }

  function setPassword(pw) {
    DB.settings.security.passwordHash = hashPw(pw);
    DB.settings.security.passwordChanged = true;
    save();
  }

  function isDefaultPassword() {
    return !(DB.settings.security && DB.settings.security.passwordChanged);
  }

  // ==========================================================================
  // VEHICLE MANAGEMENT
  // ==========================================================================
  function addVehicle(v) {
    v.id = v.id || generateId('VH');
    v.createdAt = getCurrentTimestamp();
    v.status = v.status || 'Active';
    v.totalTrips = 0;
    v.totalRevenue = 0;
    v.totalExpenses = 0;
    v.totalDistance = 0;
    v.totalFuelCost = 0;
    v.totalMaintenanceCost = 0;
    DB.vehicles.push(v);
    addAuditLog('VEHICLE_ADDED', `Vehicle ${v.plateNo || v.id} added`);
    save();
    return v;
  }

  function updateVehicle(id, updates) {
    const idx = DB.vehicles.findIndex(v => v.id === id);
    if (idx >= 0) {
      Object.assign(DB.vehicles[idx], updates, { updatedAt: getCurrentTimestamp() });
      addAuditLog('VEHICLE_UPDATED', `Vehicle ${id} updated`);
      save();
    }
  }

  function deleteVehicle(id) {
    const vehicle = DB.vehicles.find(v => v.id === id);
    DB.vehicles = DB.vehicles.filter(v => v.id !== id);
    addAuditLog('VEHICLE_DELETED', `Vehicle ${vehicle?.plateNo || id} deleted`);
    save();
  }

  function getVehicle(plateNo) {
    return DB.vehicles.find(v => v.plateNo && v.plateNo.toLowerCase() === plateNo.toLowerCase());
  }

  function getVehicleById(id) {
    return DB.vehicles.find(v => v.id === id);
  }

  function getAllVehicles() {
    return DB.vehicles;
  }

  function getVehicleStats(vehicleId) {
    const trips = DB.trips.filter(t => t.vehicleId === vehicleId);
    const fuel = DB.fuelRecords.filter(f => f.vehicleId === vehicleId);
    const maintenance = DB.maintenanceRecords.filter(m => m.vehicleId === vehicleId);
    
    return {
      totalTrips: trips.length,
      totalRevenue: trips.reduce((sum, t) => sum + (t.amount || 0), 0),
      totalExpenses: trips.reduce((sum, t) => sum + (t.cost || 0), 0),
      totalFuelCost: fuel.reduce((sum, f) => sum + (f.totalCost || 0), 0),
      totalMaintenanceCost: maintenance.reduce((sum, m) => sum + (m.cost || 0), 0),
      profit: trips.reduce((sum, t) => sum + ((t.amount || 0) - (t.cost || 0)), 0) - 
              fuel.reduce((sum, f) => sum + (f.totalCost || 0), 0) -
              maintenance.reduce((sum, m) => sum + (m.cost || 0), 0)
    };
  }

  // ==========================================================================
  // DRIVER MANAGEMENT
  // ==========================================================================
  function addDriver(d) {
    d.id = d.id || generateId('DRV');
    d.createdAt = getCurrentTimestamp();
    d.status = d.status || 'Active';
    d.rating = d.rating || 0;
    d.totalTrips = d.totalTrips || 0;
    d.completedTrips = d.completedTrips || 0;
    d.cancelledTrips = d.cancelledTrips || 0;
    d.totalDistance = d.totalDistance || 0;
    d.totalHours = d.totalHours || 0;
    d.accidents = d.accidents || 0;
    d.violations = d.violations || 0;
    d.performance = d.performance || { punctuality: 0, safety: 0, customerService: 0, vehicleMaintenance: 0 };
    d.leaves = d.leaves || { annual: 30, used: 0, remaining: 30, sick: 10, sickUsed: 0 };
    DB.drivers.push(d);
    addAuditLog('DRIVER_ADDED', `Driver ${d.name} added`);
    save();
    return d;
  }

  function updateDriver(id, updates) {
    const idx = DB.drivers.findIndex(d => d.id === id);
    if (idx >= 0) {
      Object.assign(DB.drivers[idx], updates, { updatedAt: getCurrentTimestamp() });
      addAuditLog('DRIVER_UPDATED', `Driver ${id} updated`);
      save();
    }
  }

  function deleteDriver(id) {
    const driver = DB.drivers.find(d => d.id === id);
    DB.drivers = DB.drivers.filter(d => d.id !== id);
    addAuditLog('DRIVER_DELETED', `Driver ${driver?.name || id} deleted`);
    save();
  }

  function getDriverById(id) {
    return DB.drivers.find(d => d.id === id);
  }

  function getAllDrivers() {
    return DB.drivers;
  }

  function getDriverStats(driverId) {
    const trips = DB.trips.filter(t => t.driverId === driverId);
    const completed = trips.filter(t => t.status === 'Completed');
    
    return {
      totalTrips: trips.length,
      completedTrips: completed.length,
      cancelledTrips: trips.length - completed.length,
      completionRate: trips.length > 0 ? (completed.length / trips.length * 100).toFixed(2) : 0,
      totalRevenue: trips.reduce((sum, t) => sum + (t.amount || 0), 0),
      totalDistance: trips.reduce((sum, t) => sum + (t.distance || 0), 0),
      totalHours: trips.reduce((sum, t) => sum + (t.duration || 0), 0),
      averageRating: trips.length > 0 ? (trips.reduce((sum, t) => sum + (t.driverRating || 0), 0) / trips.length).toFixed(2) : 0
    };
  }

  // ==========================================================================
  // CUSTOMER MANAGEMENT
  // ==========================================================================
  function addCustomer(c) {
    c.id = c.id || generateId('CUS');
    c.createdAt = getCurrentTimestamp();
    c.status = c.status || 'Active';
    c.totalTrips = c.totalTrips || 0;
    c.totalAmount = c.totalAmount || 0;
    c.paidAmount = c.paidAmount || 0;
    c.pendingAmount = c.pendingAmount || 0;
    c.averageTripValue = 0;
    c.contacts = c.contacts || [];
    c.feedback = c.feedback || [];
    DB.customers.push(c);
    addAuditLog('CUSTOMER_ADDED', `Customer ${c.name} added`);
    save();
    return c;
  }

  function updateCustomer(id, updates) {
    const idx = DB.customers.findIndex(c => c.id === id);
    if (idx >= 0) {
      Object.assign(DB.customers[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function deleteCustomer(id) {
    const customer = DB.customers.find(c => c.id === id);
    DB.customers = DB.customers.filter(c => c.id !== id);
    addAuditLog('CUSTOMER_DELETED', `Customer ${customer?.name || id} deleted`);
    save();
  }

  function getCustomerById(id) {
    return DB.customers.find(c => c.id === id);
  }

  function getAllCustomers() {
    return DB.customers;
  }

  function getCustomerStats(customerId) {
    const trips = DB.trips.filter(t => t.customerId === customerId);
    const invoices = DB.invoices.filter(i => i.customerId === customerId);
    const payments = DB.payments.filter(p => {
      const invoice = DB.invoices.find(i => i.id === p.invoiceId);
      return invoice && invoice.customerId === customerId;
    });
    
    return {
      totalTrips: trips.length,
      totalRevenue: trips.reduce((sum, t) => sum + (t.amount || 0), 0),
      totalInvoiced: invoices.reduce((sum, i) => sum + (i.total || 0), 0),
      totalPaid: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
      pendingAmount: invoices.reduce((sum, i) => {
        const paid = payments.filter(p => p.invoiceId === i.id).reduce((s, p) => s + p.amount, 0);
        return sum + (i.total - paid);
      }, 0),
      averageTripValue: trips.length > 0 ? (trips.reduce((sum, t) => sum + (t.amount || 0), 0) / trips.length).toFixed(2) : 0
    };
  }

  // ==========================================================================
  // TRIP MANAGEMENT (Enhanced with Return Trips)
  // ==========================================================================
  function addTrip(t) {
    t.id = t.id || generateId('TRP');
    t.createdAt = getCurrentTimestamp();
    t.status = t.status || 'Scheduled';
    t.isReturnTrip = t.isReturnTrip || false;
    t.returnTripId = t.returnTripId || null;
    t.distance = t.distance || 0;
    t.duration = t.duration || 0;
    t.driverRating = 0;
    
    DB.trips.push(t);
    
    // Update customer stats
    if (t.customerId) {
      const customer = DB.customers.find(c => c.id === t.customerId);
      if (customer) {
        customer.totalTrips++;
        customer.totalAmount += t.amount || 0;
        if (t.paymentStatus !== 'Paid') {
          customer.pendingAmount += t.amount || 0;
        }
        customer.lastTripDate = t.date || getCurrentTimestamp();
        customer.averageTripValue = customer.totalAmount / customer.totalTrips;
      }
    }
    
    // Update supplier stats
    if (t.supplierId) {
      const supplier = DB.suppliers.find(s => s.id === t.supplierId);
      if (supplier) {
        supplier.totalTrips++;
        supplier.totalAmount += t.cost || 0;
      }
    }
    
    // Update driver stats
    if (t.driverId) {
      const driver = DB.drivers.find(d => d.id === t.driverId);
      if (driver) {
        driver.totalTrips++;
        driver.totalDistance += t.distance || 0;
        driver.totalHours += t.duration || 0;
      }
    }
    
    // Update vehicle stats
    if (t.vehicleId) {
      const vehicle = DB.vehicles.find(v => v.id === t.vehicleId);
      if (vehicle) {
        vehicle.totalTrips = (vehicle.totalTrips || 0) + 1;
        vehicle.totalRevenue = (vehicle.totalRevenue || 0) + (t.amount || 0);
        vehicle.totalDistance = (vehicle.totalDistance || 0) + (t.distance || 0);
      }
    }
    
    addAuditLog('TRIP_ADDED', `Trip ${t.id} added`);
    save();
    return t;
  }

  function updateTrip(id, updates) {
    const idx = DB.trips.findIndex(t => t.id === id);
    if (idx >= 0) {
      const oldTrip = { ...DB.trips[idx] };
      Object.assign(DB.trips[idx], updates, { updatedAt: getCurrentTimestamp() });
      
      // If status changed to Completed, update stats
      if (oldTrip.status !== 'Completed' && updates.status === 'Completed') {
        if (DB.trips[idx].driverId) {
          const driver = DB.drivers.find(d => d.id === DB.trips[idx].driverId);
          if (driver) {
            driver.completedTrips++;
          }
        }
      }
      
      addAuditLog('TRIP_UPDATED', `Trip ${id} updated`);
      save();
    }
  }

  function deleteTrip(id) {
    const trip = DB.trips.find(t => t.id === id);
    DB.trips = DB.trips.filter(t => t.id !== id);
    addAuditLog('TRIP_DELETED', `Trip ${id} deleted`);
    save();
  }

  function createReturnTrip(tripId) {
    const originalTrip = DB.trips.find(t => t.id === tripId);
    if (!originalTrip) return null;
    
    const returnTrip = {
      ...originalTrip,
      id: generateId('TRP'),
      from: originalTrip.to,
      to: originalTrip.from,
      isReturnTrip: true,
      returnTripId: tripId,
      createdAt: getCurrentTimestamp(),
      status: 'Scheduled',
      amount: originalTrip.amount,
      cost: originalTrip.cost
    };
    
    DB.trips.push(returnTrip);
    
    // Link original trip
    const origIdx = DB.trips.findIndex(t => t.id === tripId);
    if (origIdx >= 0) {
      DB.trips[origIdx].returnTripId = returnTrip.id;
    }
    
    addAuditLog('RETURN_TRIP_CREATED', `Return trip ${returnTrip.id} created for ${tripId}`);
    save();
    return returnTrip;
  }

  function getTripById(id) {
    return DB.trips.find(t => t.id === id);
  }

  function getAllTrips() {
    return DB.trips;
  }

  // ==========================================================================
  // FUEL MANAGEMENT
  // ==========================================================================
  function addFuelRecord(f) {
    f.id = f.id || generateId('FUEL');
    f.createdAt = getCurrentTimestamp();
    f.totalCost = f.liters * f.pricePerLiter;
    DB.fuelRecords.push(f);
    
    // Update vehicle fuel cost
    if (f.vehicleId) {
      const vehicle = DB.vehicles.find(v => v.id === f.vehicleId);
      if (vehicle) {
        vehicle.totalFuelCost = (vehicle.totalFuelCost || 0) + f.totalCost;
      }
    }
    
    addAuditLog('FUEL_ADDED', `Fuel record added for vehicle ${f.vehicleId}`);
    save();
    return f;
  }

  function updateFuelRecord(id, updates) {
    const idx = DB.fuelRecords.findIndex(f => f.id === id);
    if (idx >= 0) {
      Object.assign(DB.fuelRecords[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function deleteFuelRecord(id) {
    DB.fuelRecords = DB.fuelRecords.filter(f => f.id !== id);
    save();
  }

  function getFuelRecords(vehicleId) {
    if (vehicleId) {
      return DB.fuelRecords.filter(f => f.vehicleId === vehicleId);
    }
    return DB.fuelRecords;
  }

  // ==========================================================================
  // MAINTENANCE MANAGEMENT
  // ==========================================================================
  function addMaintenanceRecord(m) {
    m.id = m.id || generateId('MNT');
    m.createdAt = getCurrentTimestamp();
    m.status = m.status || 'Scheduled';
    DB.maintenanceRecords.push(m);
    
    // Update vehicle maintenance cost
    if (m.vehicleId && m.status === 'Completed') {
      const vehicle = DB.vehicles.find(v => v.id === m.vehicleId);
      if (vehicle) {
        vehicle.totalMaintenanceCost = (vehicle.totalMaintenanceCost || 0) + (m.cost || 0);
      }
    }
    
    addAuditLog('MAINTENANCE_ADDED', `Maintenance scheduled for vehicle ${m.vehicleId}`);
    save();
    return m;
  }

  function updateMaintenanceRecord(id, updates) {
    const idx = DB.maintenanceRecords.findIndex(m => m.id === id);
    if (idx >= 0) {
      const oldRecord = { ...DB.maintenanceRecords[idx] };
      Object.assign(DB.maintenanceRecords[idx], updates, { updatedAt: getCurrentTimestamp() });
      
      // If status changed to Completed, update vehicle cost
      if (oldRecord.status !== 'Completed' && updates.status === 'Completed') {
        if (DB.maintenanceRecords[idx].vehicleId) {
          const vehicle = DB.vehicles.find(v => v.id === DB.maintenanceRecords[idx].vehicleId);
          if (vehicle) {
            vehicle.totalMaintenanceCost = (vehicle.totalMaintenanceCost || 0) + (DB.maintenanceRecords[idx].cost || 0);
          }
        }
      }
      
      save();
    }
  }

  function deleteMaintenanceRecord(id) {
    DB.maintenanceRecords = DB.maintenanceRecords.filter(m => m.id !== id);
    save();
  }

  function getMaintenanceRecords(vehicleId) {
    if (vehicleId) {
      return DB.maintenanceRecords.filter(m => m.vehicleId === vehicleId);
    }
    return DB.maintenanceRecords;
  }

  // ==========================================================================
  // INSURANCE MANAGEMENT
  // ==========================================================================
  function addInsuranceRecord(i) {
    i.id = i.id || generateId('INS');
    i.createdAt = getCurrentTimestamp();
    DB.insuranceRecords.push(i);
    addAuditLog('INSURANCE_ADDED', `Insurance record added for vehicle ${i.vehicleId}`);
    save();
    return i;
  }

  function updateInsuranceRecord(id, updates) {
    const idx = DB.insuranceRecords.findIndex(i => i.id === id);
    if (idx >= 0) {
      Object.assign(DB.insuranceRecords[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function deleteInsuranceRecord(id) {
    DB.insuranceRecords = DB.insuranceRecords.filter(i => i.id !== id);
    save();
  }

  function getInsuranceRecords(vehicleId) {
    if (vehicleId) {
      return DB.insuranceRecords.filter(i => i.vehicleId === vehicleId);
    }
    return DB.insuranceRecords;
  }

  // ==========================================================================
  // DOCUMENT MANAGEMENT
  // ==========================================================================
  function addDocument(d) {
    d.id = d.id || generateId('DOC');
    d.createdAt = getCurrentTimestamp();
    DB.documents.push(d);
    save();
    return d;
  }

  function deleteDocument(id) {
    DB.documents = DB.documents.filter(d => d.id !== id);
    save();
  }

  function getDocuments(entityType, entityId) {
    return DB.documents.filter(d => d.entityType === entityType && d.entityId === entityId);
  }

  // ==========================================================================
  // INVOICE MANAGEMENT
  // ==========================================================================
  function generateInvoice(tripId) {
    const trip = DB.trips.find(t => t.id === tripId);
    if (!trip) return null;
    
    const invoice = {
      id: generateId('INV'),
      invoiceNumber: `INV-${String(DB.invoices.length + 1001).padStart(6, '0')}`,
      tripId: tripId,
      customerId: trip.customerId,
      customerName: trip.customerId ? DB.customers.find(c => c.id === trip.customerId)?.name : 'Walk-in Customer',
      invoiceDate: getCurrentTimestamp(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      subtotal: trip.amount || 0,
      vatRate: DB.settings.vatRate || 5,
      vat: (trip.amount || 0) * (DB.settings.vatRate / 100),
      discount: 0,
      total: (trip.amount || 0) * (1 + DB.settings.vatRate / 100),
      paidAmount: 0,
      pendingAmount: (trip.amount || 0) * (1 + DB.settings.vatRate / 100),
      status: 'Unpaid',
      items: [{
        description: `Trip from ${trip.from} to ${trip.to}`,
        quantity: 1,
        rate: trip.amount || 0,
        amount: trip.amount || 0
      }],
      notes: '',
      terms: 'Payment due within 30 days. Late payments subject to 2% monthly interest.',
      createdAt: getCurrentTimestamp(),
      payments: []
    };
    
    DB.invoices.push(invoice);
    addAuditLog('INVOICE_GENERATED', `Invoice ${invoice.invoiceNumber} generated for trip ${tripId}`);
    save();
    return invoice;
  }

  function updateInvoice(id, updates) {
    const idx = DB.invoices.findIndex(i => i.id === id);
    if (idx >= 0) {
      Object.assign(DB.invoices[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function getAllInvoices() {
    return DB.invoices;
  }

  function getInvoiceById(id) {
    return DB.invoices.find(i => i.id === id);
  }

  // ==========================================================================
  // PAYMENT MANAGEMENT
  // ==========================================================================
  function addPayment(p) {
    p.id = p.id || generateId('PAY');
    p.createdAt = getCurrentTimestamp();
    DB.payments.push(p);
    
    // Update invoice
    if (p.invoiceId) {
      const invoice = DB.invoices.find(i => i.id === p.invoiceId);
      if (invoice) {
        const totalPaid = DB.payments
          .filter(pay => pay.invoiceId === p.invoiceId)
          .reduce((sum, pay) => sum + pay.amount, 0);
        
        invoice.paidAmount = totalPaid;
        invoice.pendingAmount = invoice.total - totalPaid;
        
        if (totalPaid >= invoice.total) {
          invoice.status = 'Paid';
        } else if (totalPaid > 0) {
          invoice.status = 'Partial';
        }
        
        // Update customer pending amount
        if (invoice.customerId) {
          const customer = DB.customers.find(c => c.id === invoice.customerId);
          if (customer) {
            customer.paidAmount = (customer.paidAmount || 0) + p.amount;
            customer.pendingAmount = Math.max(0, (customer.pendingAmount || 0) - p.amount);
          }
        }
      }
    }
    
    addAuditLog('PAYMENT_ADDED', `Payment ${p.id} added`);
    save();
    return p;
  }

  function getAllPayments() {
    return DB.payments;
  }

  // ==========================================================================
  // EXPENSE MANAGEMENT
  // ==========================================================================
  function addExpense(e) {
    e.id = e.id || generateId('EXP');
    e.createdAt = getCurrentTimestamp();
    DB.expenses.push(e);
    addAuditLog('EXPENSE_ADDED', `Expense ${e.id} added`);
    save();
    return e;
  }

  function getAllExpenses() {
    return DB.expenses;
  }

  // ==========================================================================
  // FORKLIFT MANAGEMENT
  // ==========================================================================
  function addForklift(f) {
    f.id = f.id || generateId('RK');
    f.createdAt = getCurrentTimestamp();
    DB.forklifts.push(f);
    save();
    return f;
  }

  function updateForklift(id, updates) {
    const idx = DB.forklifts.findIndex(f => f.id === id);
    if (idx >= 0) {
      Object.assign(DB.forklifts[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function deleteForklift(id) {
    DB.forklifts = DB.forklifts.filter(f => f.id !== id);
    save();
  }

  // ==========================================================================
  // SUPPLIER MANAGEMENT
  // ==========================================================================
  function addSupplier(s) {
    s.id = s.id || generateId('SUP');
    s.createdAt = getCurrentTimestamp();
    s.status = s.status || 'Active';
    s.totalTrips = s.totalTrips || 0;
    s.totalAmount = s.totalAmount || 0;
    s.pendingAmount = s.pendingAmount || 0;
    DB.suppliers.push(s);
    save();
    return s;
  }

  function updateSupplier(id, updates) {
    const idx = DB.suppliers.findIndex(s => s.id === id);
    if (idx >= 0) {
      Object.assign(DB.suppliers[idx], updates, { updatedAt: getCurrentTimestamp() });
      save();
    }
  }

  function deleteSupplier(id) {
    DB.suppliers = DB.suppliers.filter(s => s.id !== id);
    save();
  }

  function getSupplierById(id) {
    return DB.suppliers.find(s => s.id === id);
  }

  function getAllSuppliers() {
    return DB.suppliers;
  }

  // ==========================================================================
  // AUDIT LOG
  // ==========================================================================
  function addAuditLog(action, description) {
    DB.auditLogs.push({
      id: generateId('LOG'),
      action: action,
      description: description,
      timestamp: getCurrentTimestamp(),
      user: 'System',
      ipAddress: 'N/A'
    });
    
    // Keep only last 1000 logs
    if (DB.auditLogs.length > 1000) {
      DB.auditLogs = DB.auditLogs.slice(-1000);
    }
  }

  function getAuditLogs() {
    return DB.auditLogs;
  }

  // ==========================================================================
  // NOTIFICATIONS
  // ==========================================================================
  function checkNotifications() {
    const today = new Date();
    const notifications = [];
    
    // Check insurance expiry
    DB.insuranceRecords.forEach(ins => {
      const expiryDate = new Date(ins.expiryDate);
      const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry <= DB.settings.notifications.insuranceExpiry && daysUntilExpiry > 0) {
        notifications.push({
          id: generateId('NOTIF'),
          type: 'INSURANCE_EXPIRY',
          severity: daysUntilExpiry <= 7 ? 'critical' : 'warning',
          title: 'Insurance Expiring Soon',
          message: `Insurance for vehicle ${ins.vehicleId} expires in ${daysUntilExpiry} days`,
          entityId: ins.vehicleId,
          createdAt: getCurrentTimestamp()
        });
      }
    });
    
    // Check maintenance due
    DB.maintenanceRecords.forEach(mnt => {
      if (mnt.status === 'Scheduled') {
        const dueDate = new Date(mnt.dueDate);
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue <= DB.settings.notifications.maintenanceReminder && daysUntilDue > 0) {
          notifications.push({
            id: generateId('NOTIF'),
            type: 'MAINTENANCE_DUE',
            severity: daysUntilDue <= 3 ? 'critical' : 'warning',
            title: 'Maintenance Due Soon',
            message: `Maintenance for vehicle ${mnt.vehicleId} due in ${daysUntilDue} days`,
            entityId: mnt.vehicleId,
            createdAt: getCurrentTimestamp()
          });
        }
      }
    });
    
    // Check driver license expiry
    DB.drivers.forEach(drv => {
      const expiryDate = new Date(drv.licenseExpiry);
      const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry <= DB.settings.notifications.licenseExpiry && daysUntilExpiry > 0) {
        notifications.push({
          id: generateId('NOTIF'),
          type: 'LICENSE_EXPIRY',
          severity: daysUntilExpiry <= 14 ? 'critical' : 'warning',
          title: 'Driver License Expiring',
          message: `License for ${drv.name} expires in ${daysUntilExpiry} days`,
          entityId: drv.id,
          createdAt: getCurrentTimestamp()
        });
      }
    });
    
    // Check overdue invoices
    DB.invoices.forEach(inv => {
      if (inv.status !== 'Paid') {
        const dueDate = new Date(inv.dueDate);
        const daysOverdue = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
        
        if (daysOverdue > 0) {
          notifications.push({
            id: generateId('NOTIF'),
            type: 'OVERDUE_INVOICE',
            severity: daysOverdue > 30 ? 'critical' : 'warning',
            title: 'Invoice Overdue',
            message: `Invoice ${inv.invoiceNumber} is ${daysOverdue} days overdue`,
            entityId: inv.id,
            createdAt: getCurrentTimestamp()
          });
        }
      }
    });
    
    DB.notifications = notifications;
    return notifications;
  }

  function getNotifications() {
    return DB.notifications;
  }

  // ==========================================================================
  // STATISTICS & ANALYTICS
  // ==========================================================================
  function getStats() {
    const db = DB;
    const totalTrips = db.trips.length;
    const activeTrips = db.trips.filter(t => t.status === 'Scheduled' || t.status === 'In Progress').length;
    const completedTrips = db.trips.filter(t => t.status === 'Completed').length;
    const totalRevenue = db.trips.reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalExpenses = db.trips.reduce((sum, t) => sum + (t.cost || 0), 0);
    const totalProfit = totalRevenue - totalExpenses;
    const totalVehicles = db.vehicles.length;
    const activeVehicles = db.vehicles.filter(v => v.status === 'Active').length;
    const totalDrivers = db.drivers.length;
    const activeDrivers = db.drivers.filter(d => d.status === 'Active').length;
    const totalCustomers = db.customers.length;
    const activeCustomers = db.customers.filter(c => c.status === 'Active').length;
    const pendingPayments = db.customers.reduce((sum, c) => sum + (c.pendingAmount || 0), 0);
    const totalFuelCost = db.fuelRecords.reduce((sum, f) => sum + (f.totalCost || 0), 0);
    const totalMaintenanceCost = db.maintenanceRecords.reduce((sum, m) => sum + (m.cost || 0), 0);
    const totalInvoices = db.invoices.length;
    const paidInvoices = db.invoices.filter(i => i.status === 'Paid').length;
    const unpaidInvoices = db.invoices.filter(i => i.status === 'Unpaid').length;
    
    return {
      totalTrips,
      activeTrips,
      completedTrips,
      totalRevenue,
      totalExpenses,
      totalProfit,
      profitMargin: totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(2) : 0,
      totalVehicles,
      activeVehicles,
      vehicleUtilization: totalVehicles > 0 ? ((activeVehicles / totalVehicles) * 100).toFixed(2) : 0,
      totalDrivers,
      activeDrivers,
      totalCustomers,
      activeCustomers,
      pendingPayments,
      totalFuelCost,
      totalMaintenanceCost,
      totalInvoices,
      paidInvoices,
      unpaidInvoices,
      averageTripValue: totalTrips > 0 ? (totalRevenue / totalTrips).toFixed(2) : 0,
      averageProfitPerTrip: completedTrips > 0 ? (totalProfit / completedTrips).toFixed(2) : 0
    };
  }

  function getAnalytics(period = 'month') {
    const now = new Date();
    let startDate;
    
    if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (period === 'quarter') {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    } else if (period === 'year') {
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    } else {
      startDate = new Date(0);
    }
    
    const trips = DB.trips.filter(t => new Date(t.createdAt) >= startDate);
    const revenue = trips.reduce((sum, t) => sum + (t.amount || 0), 0);
    const expenses = trips.reduce((sum, t) => sum + (t.cost || 0), 0);
    const fuelCost = DB.fuelRecords.filter(f => new Date(f.createdAt) >= startDate).reduce((sum, f) => sum + (f.totalCost || 0), 0);
    const maintenanceCost = DB.maintenanceRecords.filter(m => new Date(m.createdAt) >= startDate).reduce((sum, m) => sum + (m.cost || 0), 0);
    
    return {
      period,
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
      trips: trips.length,
      revenue,
      expenses,
      fuelCost,
      maintenanceCost,
      totalExpenses: expenses + fuelCost + maintenanceCost,
      profit: revenue - expenses - fuelCost - maintenanceCost,
      avgPerTrip: trips.length > 0 ? revenue / trips.length : 0,
      profitMargin: revenue > 0 ? ((revenue - expenses - fuelCost - maintenanceCost) / revenue * 100).toFixed(2) : 0
    };
  }

  function getVehicleUtilization() {
    return DB.vehicles.map(v => {
      const trips = DB.trips.filter(t => t.vehicleId === v.id && t.status === 'Completed');
      const totalHours = trips.reduce((sum, t) => sum + (t.duration || 0), 0);
      const maxHours = 26 * 8; // 26 working days * 8 hours
      
      return {
        vehicleId: v.id,
        plateNo: v.plateNo,
        totalTrips: trips.length,
        totalHours,
        utilizationRate: ((totalHours / maxHours) * 100).toFixed(2),
        revenue: trips.reduce((sum, t) => sum + (t.amount || 0), 0),
        efficiency: trips.length > 0 ? (trips.reduce((sum, t) => sum + (t.amount || 0), 0) / trips.length).toFixed(2) : 0
      };
    });
  }

  function getDriverPerformance() {
    return DB.drivers.map(d => {
      const trips = DB.trips.filter(t => t.driverId === d.id && t.status === 'Completed');
      const totalHours = trips.reduce((sum, t) => sum + (t.duration || 0), 0);
      const totalDistance = trips.reduce((sum, t) => sum + (t.distance || 0), 0);
      
      return {
        driverId: d.id,
        name: d.name,
        totalTrips: trips.length,
        totalHours,
        totalDistance,
        avgRating: trips.length > 0 ? (trips.reduce((sum, t) => sum + (t.driverRating || d.rating || 0), 0) / trips.length).toFixed(2) : 0,
        efficiency: totalHours > 0 ? (trips.length / totalHours).toFixed(2) : 0,
        revenue: trips.reduce((sum, t) => sum + (t.amount || 0), 0)
      };
    });
  }

  // ==========================================================================
  // BACKUP & RESTORE
  // ==========================================================================
  function createBackup() {
    const backup = {
      id: generateId('BKP'),
      createdAt: getCurrentTimestamp(),
      data: JSON.stringify(DB),
      size: JSON.stringify(DB).length
    };
    
    DB.backups.push(backup);
    
    // Keep only last 10 backups
    if (DB.backups.length > 10) {
      DB.backups = DB.backups.slice(-10);
    }
    
    save();
    return backup;
  }

  function restoreBackup(backupId) {
    const backup = DB.backups.find(b => b.id === backupId);
    if (backup) {
      const restoredData = JSON.parse(backup.data);
      Object.assign(DB, restoredData);
      save();
      return true;
    }
    return false;
  }

  function getAllBackups() {
    return DB.backups;
  }

  // ==========================================================================
  // INITIALIZE
  // ==========================================================================
  load();

  return {
    get, checkPassword, setPassword, isDefaultPassword, configureFirebase, loadFromFirebase,
    
    // Vehicle
    addVehicle, updateVehicle, deleteVehicle, getVehicle, getVehicleById, getAllVehicles, getVehicleStats,
    
    // Driver
    addDriver, updateDriver, deleteDriver, getDriverById, getAllDrivers, getDriverStats,
    
    // Customer
    addCustomer, updateCustomer, deleteCustomer, getCustomerById, getAllCustomers, getCustomerStats,
    
    // Trip
    addTrip, updateTrip, deleteTrip, createReturnTrip, getTripById, getAllTrips,
    
    // Forklift
    addForklift, updateForklift, deleteForklift,
    
    // Supplier
    addSupplier, updateSupplier, deleteSupplier, getSupplierById, getAllSuppliers,
    
    // Fuel
    addFuelRecord, updateFuelRecord, deleteFuelRecord, getFuelRecords,
    
    // Maintenance
    addMaintenanceRecord, updateMaintenanceRecord, deleteMaintenanceRecord, getMaintenanceRecords,
    
    // Insurance
    addInsuranceRecord, updateInsuranceRecord, deleteInsuranceRecord, getInsuranceRecords,
    
    // Documents
    addDocument, deleteDocument, getDocuments,
    
    // Invoice
    generateInvoice, updateInvoice, getAllInvoices, getInvoiceById,
    
    // Payment
    addPayment, getAllPayments,
    
    // Expense
    addExpense, getAllExpenses,
    
    // Audit
    getAuditLogs,
    
    // Notifications
    checkNotifications, getNotifications,
    
    // Analytics
    getStats, getAnalytics, getVehicleUtilization, getDriverPerformance,
    
    // Backup
    createBackup, restoreBackup, getAllBackups
  };
})();
