const API_BASE_URL = "http://127.0.0.1:8000";
// ==========================================
// DASHBOARD DATA
// ==========================================

export async function fetchDashboardData() {
  const endpoints = [
    { name: "forecast", url: "/api/forecast-demand" },
    { name: "network", url: "/api/network-analysis" },
    { name: "recommendations", url: "/api/recommendations" }
  ];

  const results = await Promise.all(
    endpoints.map(async (endpoint) => {
      const response = await fetch(
        `${API_BASE_URL}${endpoint.url}`
      );

      if (!response.ok) {
        throw new Error(`${endpoint.name} API failed`);
      }

      return {
        [endpoint.name]: await response.json()
      };
    })
  );

  return Object.assign({}, ...results);
}


// ==========================================
// DELIVERY RISK PREDICTION
// ==========================================

export async function predictDeliveryRisk(orderData) {
  const response = await fetch(
    `${API_BASE_URL}/api/predict-delivery-risk`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        order_data: orderData
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Prediction failed");
  }

  return result;
}


// ==========================================
// DEMAND ANOMALY DETECTION
// ==========================================

export async function detectDemandAnomaly(demandData) {
  const response = await fetch(
    `${API_BASE_URL}/api/detect-anomaly`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        demand_data: demandData
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Anomaly detection failed"
    );
  }

  return result;
}


// ==========================================
// NETWORK ANALYSIS
// ==========================================

export async function fetchNetworkAnalysis() {
  const response = await fetch(
    `${API_BASE_URL}/api/network-analysis`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Network analysis failed"
    );
  }

  return result;
}


// ==========================================
// DEMAND FORECAST
// ==========================================

export async function fetchDemandForecast(days = 7) {
  const response = await fetch(
    `${API_BASE_URL}/api/forecast-demand?days=${days}`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Demand forecast failed"
    );
  }

  return result.forecast;
}


// ==========================================
// MULTI-AGENT AI SYSTEM
// ==========================================

export async function runAIAgents(orderData = null) {
  const response = await fetch(
    `${API_BASE_URL}/api/run-ai-agents`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        order_data: orderData
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Multi-Agent AI analysis failed"
    );
  }

  return result;
}


// ==========================================
// INVENTORY MANAGEMENT
// ==========================================

// Fetch inventory items
export async function fetchInventory() {
  const response = await fetch(
    `${API_BASE_URL}/api/inventory`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to fetch inventory"
    );
  }

  return result;
}


// Add inventory item
export async function addInventoryItem(itemData) {
  const response = await fetch(
    `${API_BASE_URL}/api/inventory`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(itemData)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to add inventory item"
    );
  }

  return result;
}


// Update inventory stock
export async function updateInventoryStock(
  productId,
  newStock
) {
  const response = await fetch(
    `${API_BASE_URL}/api/inventory/${encodeURIComponent(productId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        new_stock: newStock
      })
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to update stock"
    );
  }

  return result;
}


// Fetch inventory analysis
export async function fetchInventoryAnalysis() {
  const response = await fetch(
    `${API_BASE_URL}/api/inventory/analysis`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Inventory analysis failed"
    );
  }

  return result;
}
// MODEL PERFORMANCE EVALUATION
export async function fetchModelEvaluation() {
  const response = await fetch(
    `${API_BASE_URL}/api/model-evaluation`
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Failed to fetch model evaluation"
    );
  }

  return result.data;
}