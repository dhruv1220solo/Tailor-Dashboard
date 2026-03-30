// Simple localStorage wrapper
const ORDERS_KEY = 'tailortrack_orders';
const CATALOG_KEY = 'tailortrack_catalog';
const CUSTOMERS_KEY = 'tailortrack_customers';
const DESIGNS_KEY = 'tailortrack_designs';

export const initStorage = () => {
  if (!localStorage.getItem(CATALOG_KEY)) {
    const defaultCatalog = [
      { id: '1', name: 'Men\'s Shirt', price: 500 },
      { id: '2', name: 'Men\'s Trousers', price: 600 },
      { id: '3', name: 'Two-piece Suit', price: 3500 },
      { id: '4', name: 'Kurta Pyjama', price: 1200 },
      { id: '5', name: 'Women\'s Blouse', price: 400 },
      { id: '6', name: 'Salwar Suit', price: 800 }
    ];
    localStorage.setItem(CATALOG_KEY, JSON.stringify(defaultCatalog));
  }

  if (!localStorage.getItem(DESIGNS_KEY)) {
    const defaultDesigns = [
      { id: '1', src: '/designs/gown.png', title: 'Evening Gown', isDefault: true },
      { id: '2', src: '/designs/suit.png', title: 'Premium Navy Suit', isDefault: true },
      { id: '3', src: '/designs/kurta.png', title: 'Traditional Kurta', isDefault: true },
      { id: '4', src: '/designs/blouse.png', title: 'Silk Blouse', isDefault: true },
    ];
    localStorage.setItem(DESIGNS_KEY, JSON.stringify(defaultDesigns));
  }

  if (!localStorage.getItem(ORDERS_KEY)) localStorage.setItem(ORDERS_KEY, JSON.stringify([]));
  if (!localStorage.getItem(CUSTOMERS_KEY)) localStorage.setItem(CUSTOMERS_KEY, JSON.stringify([]));
};

// Customers
export const getCustomers = () => JSON.parse(localStorage.getItem(CUSTOMERS_KEY) || '[]');
export const saveCustomer = (customer) => {
  const customers = getCustomers();
  const newCustomer = { ...customer, id: customer.id || Date.now().toString(), createdAt: customer.createdAt || new Date().toISOString() };
  const existingIndex = customers.findIndex(c => c.id === newCustomer.id);
  if (existingIndex >= 0) customers[existingIndex] = newCustomer;
  else customers.unshift(newCustomer);
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  return newCustomer;
};
export const deleteCustomer = (id) => {
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(getCustomers().filter(c => c.id !== id)));
};

// Orders
export const getOrders = () => JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
export const saveOrder = (order) => {
  const orders = getOrders();
  const newOrder = {
    ...order,
    id: order.id || Date.now().toString(),
    createdAt: order.createdAt || new Date().toISOString(),
    status: order.status || 'Pending',
    paymentStatus: order.paymentStatus || 'Unpaid'
  };
  const existingIndex = orders.findIndex(o => o.id === newOrder.id);
  if (existingIndex >= 0) orders[existingIndex] = newOrder;
  else orders.unshift(newOrder);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

  // Also auto-save/update customer if customerName exists
  if (newOrder.customerName) {
    const customers = getCustomers();
    const existingCust = customers.find(c => c.name.toLowerCase() === newOrder.customerName.toLowerCase());
    if (!existingCust) saveCustomer({ name: newOrder.customerName });
  }

  return newOrder;
};
export const updateOrderStatus = (orderId, updates) => {
  const orders = getOrders();
  const existingIndex = orders.findIndex(o => o.id === orderId);
  if (existingIndex >= 0) {
    orders[existingIndex] = { ...orders[existingIndex], ...updates };
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return orders[existingIndex];
  }
  return null;
}

export const updateOrder = (orderId, updatedOrderData) => {
  const orders = getOrders();
  const existingIndex = orders.findIndex(o => o.id === orderId);
  if (existingIndex >= 0) {
    orders[existingIndex] = { ...orders[existingIndex], ...updatedOrderData };
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    if (updatedOrderData.customerName) {
      const customers = getCustomers();
      const existingCust = customers.find(c => c.name.toLowerCase() === updatedOrderData.customerName.toLowerCase());
      if (!existingCust) saveCustomer({ name: updatedOrderData.customerName });
    }
    
    return orders[existingIndex];
  }
  return null;
};

export const deleteOrder = (orderId) => {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(getOrders().filter(o => o.id !== orderId)));
};

// Catalog
export const getCatalog = () => JSON.parse(localStorage.getItem(CATALOG_KEY) || '[]');
export const saveCatalogItem = (item) => {
  const catalog = getCatalog();
  const newItem = { ...item, id: item.id || Date.now().toString() };
  const existingIndex = catalog.findIndex(c => c.id === newItem.id);
  if (existingIndex >= 0) catalog[existingIndex] = newItem;
  else catalog.push(newItem);
  localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
  return newItem;
};
export const deleteCatalogItem = (itemId) => {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(getCatalog().filter(c => c.id !== itemId)));
};

// Designs
export const getDesigns = () => JSON.parse(localStorage.getItem(DESIGNS_KEY) || '[]');
export const saveDesign = (design) => {
  const designs = getDesigns();
  const newDesign = { ...design, id: design.id || Date.now().toString() };
  designs.unshift(newDesign);
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(designs));
  return newDesign;
};
export const deleteDesign = (id) => {
  localStorage.setItem(DESIGNS_KEY, JSON.stringify(getDesigns().filter(d => d.id !== id)));
};

// Backup & Restore
export const exportData = () => {
  const data = {
    catalog: getCatalog(),
    orders: getOrders(),
    customers: getCustomers(),
    designs: getDesigns()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tailortrack_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importData = (jsonData) => {
  try {
    const data = JSON.parse(jsonData);
    if (data.catalog) localStorage.setItem(CATALOG_KEY, JSON.stringify(data.catalog));
    if (data.orders) localStorage.setItem(ORDERS_KEY, JSON.stringify(data.orders));
    if (data.customers) localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(data.customers));
    if (data.designs) localStorage.setItem(DESIGNS_KEY, JSON.stringify(data.designs));
    return true;
  } catch (error) {
    console.error("Failed to parse backup data", error);
    return false;
  }
};

