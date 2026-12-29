
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  Truck,
  TrendingUp,
  Activity,
  Network,
  BrainCircuit,
  Bell,
  Search,
  Package,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  BarChart3,
  CalendarDays
} from "lucide-react";

import {
  fetchDashboardData,
  predictDeliveryRisk,
  detectDemandAnomaly,
  fetchNetworkAnalysis,
  runAIAgents,
  fetchInventory,
  addInventoryItem,
  updateInventoryStock,
  fetchInventoryAnalysis,
  fetchModelEvaluation
} from "./api";

import "./App.css";

const API_BASE_URL = "http://127.0.0.1:8000";

// ==========================================
// DEMAND FORECAST CHART
// ==========================================

function ForecastChart({ data }) {
  if (!data || data.length === 0) {
    return <p>No forecast data available.</p>;
  }

  const values = data.map((item) =>
    Number(item.predicted_demand)
  );

  const minValue = Math.min(0, ...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || 1;

  const chartPoints = data.map((item, index) => {
    const x =
      data.length === 1
        ? 380
        : 36 + (index * 688) / (data.length - 1);

    const y =
      210 -
      ((Number(item.predicted_demand) - minValue) / range) * 170;

    return { x, y, item };
  });

  const polyline = chartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <div className="forecast-chart">
      <svg
        viewBox="0 0 760 260"
        role="img"
        aria-label="Daily predicted demand line chart"
        style={{
          width: "100%",
          height: "auto",
          overflow: "visible"
        }}
      >
        {[40, 95, 150, 210].map((y) => (
          <line
            key={y}
            x1="36"
            y1={y}
            x2="724"
            y2={y}
            stroke="currentColor"
            opacity="0.12"
            strokeDasharray="5 5"
          />
        ))}

        <polyline
          points={polyline}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {chartPoints.map((point, index) => (
          <g key={`${point.item.forecast_date}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#38bdf8"
              stroke="#0f172a"
              strokeWidth="2"
            />

            <text
              x={point.x}
              y={point.y - 13}
              textAnchor="middle"
              fill="currentColor"
              fontSize="11"
            >
              {Number(point.item.predicted_demand).toFixed(1)}
            </text>

            <text
              x={point.x}
              y="238"
              textAnchor="middle"
              fill="currentColor"
              fontSize="11"
            >
              {point.item.forecast_date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}


// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("Dashboard");

  const [recommendationLoading, setRecommendationLoading] =
    useState(false);

  const [recommendationError, setRecommendationError] =
    useState("");

  // ==========================================
  // DELIVERY PREDICTION STATES
  // ==========================================

  const [orderData, setOrderData] = useState({
    "Shipping Mode": "Standard Class",
    "Order Item Quantity": 2,
    "Order Item Product Price": 100,
    "Order Item Discount": 10,
    "Order Item Discount Rate": 0.1,
    "Category Name": "Fishing",
    "Department Name": "Fan Shop",
    "Market": "USCA",
    "Order Region": "West of USA",
    "Order Country": "United States",
    "Customer Country": "Puerto Rico",
    "Customer State": "PR",
    "Customer City": "Caguas",
    "Days for shipment (scheduled)": 4,
    "Order_Year": 2017,
    "Order_Month": 6,
    "Order_Weekday": 2
  });

  const [prediction, setPrediction] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // ==========================================
  // ANOMALY DETECTION STATES
  // ==========================================

  const [anomalyData, setAnomalyData] = useState({
    "Daily_Demand": 100,
    "Previous_Day_Demand": 95,
    "Rolling_Average_7": 98,
    "Rolling_Std_7": 10,
    "Day_of_Week": 2,
    "Month": 6
  });

  const [anomalyResult, setAnomalyResult] = useState(null);
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [anomalyError, setAnomalyError] = useState("");

  // ==========================================
  // NETWORK ANALYSIS STATES
  // ==========================================

  const [networkData, setNetworkData] = useState(null);
  const [networkLoading, setNetworkLoading] = useState(false);
  const [networkError, setNetworkError] = useState("");

  // ==========================================
  // DEMAND FORECAST STATES
  // ==========================================

  const [forecastDays, setForecastDays] = useState(7);
  const [forecastData, setForecastData] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState("");

  // ==========================================
  // MULTI-AGENT AI STATES
  // ==========================================

  const [agentReport, setAgentReport] = useState(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState("");

  // ==========================================
  // INVENTORY MANAGEMENT STATES
  // ==========================================

  const [inventoryItems, setInventoryItems] = useState([]);
  const [inventoryAnalysis, setInventoryAnalysis] = useState([]);

  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [inventoryMessage, setInventoryMessage] = useState("");

  const [inventoryForm, setInventoryForm] = useState({
    product_id: "",
    product_name: "",
    current_stock: 0,
    reorder_level: 0,
    lead_time_days: 1,
    buffer_days: 2
  });

  const [stockUpdates, setStockUpdates] = useState({});

  // ==========================================
  // MODEL PERFORMANCE STATES
  // ==========================================

  const [modelEvaluation, setModelEvaluation] = useState(null);
  const [modelEvaluationLoading, setModelEvaluationLoading] = useState(false);
  const [modelEvaluationError, setModelEvaluationError] = useState("");


  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {
    fetchDashboardData()
      .then((data) => {
        setDashboard(data);
        setForecastData(data?.forecast?.forecast || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);


  // ==========================================
  // DASHBOARD VALUES
  // ==========================================

  const forecast =
    forecastData?.predicted_demand ??
    dashboard?.forecast?.forecast?.predicted_demand;

  const network =
    dashboard?.network?.network?.total_nodes;

  const recommendations =
    dashboard?.recommendations?.data?.recommendations || [];

  const anomalyAnalysis =
    dashboard?.recommendations?.data?.anomaly_analysis || {};


  // ==========================================
  // SIDEBAR MENU
  // ==========================================

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Delivery Risk", icon: Truck },
    { name: "Demand Forecast", icon: TrendingUp },
    { name: "Anomaly Detection", icon: Activity },
    { name: "Network Analysis", icon: Network },
    { name: "AI Recommendations", icon: BrainCircuit },
    { name: "AI Agents", icon: BrainCircuit },
    { name: "Inventory Management", icon: Package },
    { name: "Model Performance", icon: BarChart3 }
  ];


  // ==========================================
  // DELIVERY PREDICTION
  // ==========================================

  const handlePrediction = async () => {
    try {
      setPredicting(true);
      setPredictionError("");
      setPrediction(null);

      const result = await predictDeliveryRisk(orderData);
      setPrediction(result.prediction);

    } catch (err) {
      setPredictionError(err.message);

    } finally {
      setPredicting(false);
    }
  };


  // ==========================================
  // RUN MULTI-AGENT AI ANALYSIS
  // ==========================================

  const handleRunAgents = async () => {
    try {
      setAgentLoading(true);
      setAgentError("");
      setAgentReport(null);

      const result = await runAIAgents(orderData);
      setAgentReport(result.report);

    } catch (err) {
      setAgentError(err.message);

    } finally {
      setAgentLoading(false);
    }
  };


  // ==========================================
  // DEMAND ANOMALY DETECTION
  // ==========================================

  const handleAnomalyDetection = async () => {
    try {
      setAnomalyLoading(true);
      setAnomalyError("");
      setAnomalyResult(null);

      const result = await detectDemandAnomaly(anomalyData);
      setAnomalyResult(result);

    } catch (err) {
      setAnomalyError(err.message);

    } finally {
      setAnomalyLoading(false);
    }
  };


  // ==========================================
  // LOAD NETWORK ANALYSIS
  // ==========================================

  const handleNetworkAnalysis = async () => {
    try {
      setNetworkLoading(true);
      setNetworkError("");

      const result = await fetchNetworkAnalysis();
      setNetworkData(result.network);

    } catch (err) {
      setNetworkError(err.message);

    } finally {
      setNetworkLoading(false);
    }
  };


  // ==========================================
  // FETCH CONFIGURABLE DEMAND FORECAST
  // ==========================================

  const handleForecastRefresh = async (days = forecastDays) => {
    try {
      setForecastLoading(true);
      setForecastError("");

      const response = await fetch(
        `${API_BASE_URL}/api/forecast-demand?days=${days}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Demand forecast failed"
        );
      }

      setForecastData(result.forecast);

    } catch (err) {
      setForecastError(err.message);

    } finally {
      setForecastLoading(false);
    }
  };


  // ==========================================
  // CHANGE FORECAST PERIOD
  // ==========================================

  const handleForecastPeriodChange = (event) => {
    const days = Number(event.target.value);
    setForecastDays(days);
    handleForecastRefresh(days);
  };


  // ==========================================
  // REFRESH AI RECOMMENDATIONS
  // ==========================================

  const handleRefreshRecommendations = async () => {
    try {
      setRecommendationLoading(true);
      setRecommendationError("");

      const response = await fetch(
        `${API_BASE_URL}/api/recommendations`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Failed to load recommendations"
        );
      }

      setDashboard((previous) => ({
        ...previous,
        recommendations: result
      }));

    } catch (err) {
      setRecommendationError(err.message);

    } finally {
      setRecommendationLoading(false);
    }
  };


  // ==========================================
  // REFRESH RECOMMENDATIONS WHEN OPENING PAGE
  // ==========================================

  useEffect(() => {
    if (activePage === "AI Recommendations") {
      handleRefreshRecommendations();
    }
  }, [activePage]);


  // ==========================================
  // LOAD MODEL PERFORMANCE
  // ==========================================

  const handleLoadModelEvaluation = async () => {
    try {
      setModelEvaluationLoading(true);
      setModelEvaluationError("");

      const result = await fetchModelEvaluation();

      setModelEvaluation(result);

    } catch (err) {
      setModelEvaluationError(err.message);

    } finally {
      setModelEvaluationLoading(false);
    }
  };

  useEffect(() => {
    if (activePage === "Model Performance") {
      handleLoadModelEvaluation();
    }
  }, [activePage]);


  // ==========================================
  // INVENTORY: LOAD ITEMS AND ANALYSIS
  // ==========================================

  const handleLoadInventory = async () => {
    try {
      setInventoryLoading(true);
      setInventoryError("");
      setInventoryMessage("");

      const [inventoryResult, analysisResult] = await Promise.all([
        fetchInventory(),
        fetchInventoryAnalysis()
      ]);

      setInventoryItems(inventoryResult.inventory || []);

      setInventoryAnalysis(
        analysisResult.inventory_analysis || []
      );

    } catch (err) {
      setInventoryError(err.message);

    } finally {
      setInventoryLoading(false);
    }
  };


  // ==========================================
  // INVENTORY: ADD PRODUCT
  // ==========================================

  const handleAddInventory = async (event) => {
    event.preventDefault();

    try {
      setInventoryLoading(true);
      setInventoryError("");
      setInventoryMessage("");

      const payload = {
        ...inventoryForm,
        current_stock: Number(inventoryForm.current_stock),
        reorder_level: Number(inventoryForm.reorder_level),
        lead_time_days: Number(inventoryForm.lead_time_days),
        buffer_days: Number(inventoryForm.buffer_days)
      };

      const result = await addInventoryItem(payload);

      setInventoryMessage(
        result.message || "Inventory item added successfully."
      );

      setInventoryForm({
        product_id: "",
        product_name: "",
        current_stock: 0,
        reorder_level: 0,
        lead_time_days: 1,
        buffer_days: 2
      });

      await handleLoadInventory();

    } catch (err) {
      setInventoryError(err.message);

    } finally {
      setInventoryLoading(false);
    }
  };


  // ==========================================
  // INVENTORY: UPDATE STOCK
  // ==========================================

  const handleUpdateStock = async (productId, currentStock) => {
    try {
      setInventoryLoading(true);
      setInventoryError("");
      setInventoryMessage("");

      const newStock = Number(
        stockUpdates[productId] ?? currentStock
      );

      if (!Number.isFinite(newStock) || newStock < 0) {
        throw new Error(
          "Stock quantity must be zero or greater."
        );
      }

      const result = await updateInventoryStock(
        productId,
        newStock
      );

      setInventoryMessage(
        result.message || "Stock updated successfully."
      );

      await handleLoadInventory();

    } catch (err) {
      setInventoryError(err.message);

    } finally {
      setInventoryLoading(false);
    }
  };


  // ==========================================
  // LOAD INVENTORY WHEN PAGE OPENS
  // ==========================================

  useEffect(() => {
    if (activePage === "Inventory Management") {
      handleLoadInventory();
    }
  }, [activePage]);


  // ==========================================
  // PRIORITY STYLING
  // ==========================================

  const getPriorityClass = (priority) => {
    const value = priority?.toLowerCase();

    if (value === "high") return "high";
    if (value === "medium") return "medium";
    if (value === "low") return "low";

    return "medium";
  };


  // ==========================================
  // PRIORITY ICON
  // ==========================================

  const getPriorityIcon = (priority) => {
    const value = priority?.toLowerCase();

    if (value === "high") return AlertTriangle;
    if (value === "low") return CheckCircle;

    return Lightbulb;
  };


  // ==========================================
  // FORMAT ANOMALY VALUES
  // ==========================================

  const formatMetric = (value) => {
    if (value === undefined || value === null) {
      return "Unavailable";
    }

    return Number(value).toFixed(2);
  };


  // ==========================================
  // RENDER APPLICATION
  // ==========================================

  return (

    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="logo">
          <BrainCircuit size={30} />
          <span>SupplyChain Pulse AI</span>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.name}
                className={
                  activePage === item.name ? "active" : ""
                }
                onClick={() => setActivePage(item.name)}
              >
                <Icon />
                {item.name}
              </a>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <Package size={20} />
          <span>AI Supply Chain Platform</span>
        </div>

      </aside>


      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>
              Welcome to your supply chain intelligence center.
            </p>
          </div>

          <div className="top-actions">
            <Search />
            <Bell />
            <div className="profile">M</div>
          </div>
        </header>


        {loading && (
          <p>Loading AI dashboard data...</p>
        )}

        {error && (
          <p className="error-message">
            Backend connection error: {error}
          </p>
        )}


        {/* ====================================== */}
        {/* DASHBOARD PAGE */}
        {/* ====================================== */}

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <div>
                <h1>Supply Chain Overview</h1>
                <p>
                  Monitor operations, predict risks and make
                  smarter supply chain decisions with AI.
                </p>
              </div>

              <BrainCircuit size={65} />
            </section>


            <section className="stats-grid">

              <div className="stat-card">
                <Truck />
                <p>Delivery Risk</p>
                <h2>ML Model Ready</h2>
                <span>XGBoost prediction</span>
              </div>

              <div className="stat-card">
                <TrendingUp />
                <p>Predicted Demand</p>

                <h2>
                  {forecast !== undefined
                    ? `${forecast} Units`
                    : "Unavailable"}
                </h2>

                <span>Historical-data-based projection</span>
              </div>

              <div className="stat-card">
                <Activity />
                <p>Anomaly Detection</p>
                <h2>Active</h2>
                <span>Isolation Forest model</span>
              </div>

              <div className="stat-card">
                <Network />
                <p>Network Nodes</p>

                <h2>
                  {network !== undefined
                    ? network
                    : "Unavailable"}
                </h2>

                <span>Product-region network</span>
              </div>

            </section>


            <section className="overview-section">

              <h2>AI Recommendations</h2>

              {recommendations.length > 0 ? (
                recommendations.map((item, index) => {
                  const PriorityIcon =
                    getPriorityIcon(item.priority);

                  return (
                    <div
                      className="recommendation"
                      key={index}
                    >
                      <div className="recommendation-title">
                        <h3>{item.category}</h3>

                        <span
                          className={`priority-badge ${getPriorityClass(
                            item.priority
                          )}`}
                        >
                          <PriorityIcon size={14} />
                          {item.priority} Priority
                        </span>
                      </div>

                      <p>{item.recommendation}</p>
                    </div>
                  );
                })
              ) : (
                <p>No recommendations available yet.</p>
              )}

            </section>
          </>
        )}


        {/* ====================================== */}
        {/* DELIVERY RISK PAGE */}
        {/* ====================================== */}

        {activePage === "Delivery Risk" && (

          <section className="overview-section">

            <h2>Delivery Risk Prediction</h2>

            <p>
              Predict shipment delays using the trained
              Machine Learning models.
            </p>

            <div className="recommendation">

              <h3>Shipment Information</h3>

              {Object.entries(orderData).map(([key, value]) => (
                <div className="form-group" key={key}>
                  <label>{key}</label>

                  <input
                    type={
                      typeof value === "number"
                        ? "number"
                        : "text"
                    }
                    value={value}
                    onChange={(event) => {
                      const newValue =
                        typeof value === "number"
                          ? Number(event.target.value)
                          : event.target.value;

                      setOrderData((previous) => ({
                        ...previous,
                        [key]: newValue
                      }));
                    }}
                  />
                </div>
              ))}

              <button
                onClick={handlePrediction}
                disabled={predicting}
                className="predict-button"
              >
                {predicting
                  ? "Predicting..."
                  : "Predict Delivery Risk"}
              </button>

              {predictionError && (
                <p className="error-message">
                  {predictionError}
                </p>
              )}

              {prediction && (
                <div className="recommendation">
                  <h3>Prediction Result</h3>

                  <p>
                    Risk Status: {prediction.risk_status}
                  </p>

                  <p>
                    Risk Percentage: {prediction.risk_percentage}%
                  </p>

                  <p>
                    Prediction:{" "}
                    {prediction.late_delivery_prediction}
                  </p>
                </div>
              )}

            </div>

          </section>
        )}


        {/* ====================================== */}
        {/* DEMAND FORECAST PAGE */}
        {/* ====================================== */}

        {activePage === "Demand Forecast" && (

          <section className="overview-section">

            <div className="recommendation-header">
              <div>
                <h2>Demand Forecasting</h2>

                <p>
                  Machine Learning-based product demand
                  forecasting.
                </p>
              </div>

              <select
                value={forecastDays}
                onChange={handleForecastPeriodChange}
              >
                <option value={7}>Next 7 Days</option>
                <option value={14}>Next 14 Days</option>
                <option value={30}>Next 30 Days</option>
              </select>

            </div>

            <div className="recommendation">
              <h3>Forecast Information</h3>

              <p>
                Historical data through:{" "}
                {forecastData?.historical_data_through ||
                  "2017-10-02"}
              </p>

              <p>
                Forecast type: Historical-data-based
                recursive prediction.
              </p>

              <p>
                This model uses historical records and
                does not represent real-time demand.
              </p>
            </div>

            {forecastLoading && (
              <p>Generating demand forecast...</p>
            )}

            {forecastError && (
              <p className="error-message">
                {forecastError}
              </p>
            )}

            {forecastData?.forecast && (
              <>
                <div className="stats-grid">

                  <div className="stat-card">
                    <TrendingUp />
                    <p>Next-Day Demand</p>

                    <h2>
                      {forecastData.predicted_demand}
                    </h2>

                    <span>Predicted units</span>
                  </div>

                  <div className="stat-card">
                    <Activity />
                    <p>Forecast Period</p>

                    <h2>
                      {forecastData.forecast_days}
                    </h2>

                    <span>Days</span>
                  </div>

                  <div className="stat-card">
                    <Package />
                    <p>Product ID</p>

                    <h2>
                      {forecastData.product_id}
                    </h2>
                  </div>

                </div>

                <div className="recommendation">
                  <h3>Demand Forecast Chart</h3>

                  <ForecastChart
                    data={forecastData.forecast}
                  />
                </div>

                <div className="recommendation">
                  <h3>Forecast Details</h3>

                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Predicted Demand</th>
                      </tr>
                    </thead>

                    <tbody>
                      {forecastData.forecast.map(
                        (item, index) => (
                          <tr key={index}>
                            <td>{item.forecast_date}</td>

                            <td>
                              {item.predicted_demand} Units
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

          </section>
        )}


        {/* ====================================== */}
        {/* ANOMALY DETECTION PAGE */}
        {/* ====================================== */}

        {activePage === "Anomaly Detection" && (

          <section className="overview-section">

            <h2>Demand Anomaly Detection</h2>

            <p>
              Detect unusual demand patterns using
              the Isolation Forest model.
            </p>

            <div className="recommendation">

              <h3>Demand Input Features</h3>

              {Object.entries(anomalyData).map(([key, value]) => (
                <div className="form-group" key={key}>
                  <label>{key}</label>

                  <input
                    type="number"
                    value={value}
                    onChange={(event) => {
                      setAnomalyData((previous) => ({
                        ...previous,
                        [key]: Number(event.target.value)
                      }));
                    }}
                  />
                </div>
              ))}

              <button
                onClick={handleAnomalyDetection}
                disabled={anomalyLoading}
                className="predict-button"
              >
                {anomalyLoading
                  ? "Analyzing..."
                  : "Detect Anomaly"}
              </button>

              {anomalyError && (
                <p className="error-message">
                  {anomalyError}
                </p>
              )}

              {anomalyResult && (
                <div className="recommendation">
                  <h3>
                    {anomalyResult.anomaly_status}
                  </h3>

                  <p>
                    Anomaly Score:{" "}
                    {formatMetric(
                      anomalyResult.anomaly_score
                    )}
                  </p>

                  <p>
                    This score is not a probability.
                  </p>
                </div>
              )}

            </div>

          </section>
        )}


        {/* ====================================== */}
        {/* NETWORK ANALYSIS PAGE */}
        {/* ====================================== */}

        {activePage === "Network Analysis" && (

          <section className="overview-section">

            <h2>Supply Chain Network Analysis</h2>

            <p>
              Analyze relationships between products and
              regions using NetworkX graph analysis.
            </p>

            <button
              onClick={handleNetworkAnalysis}
              disabled={networkLoading}
              className="predict-button"
            >
              {networkLoading
                ? "Analyzing Network..."
                : "Refresh Network Analysis"}
            </button>

            {networkError && (
              <p className="error-message">
                {networkError}
              </p>
            )}

            {networkData && (
              <>
                <section className="stats-grid">

                  <div className="stat-card">
                    <Network />
                    <p>Total Nodes</p>
                    <h2>{networkData.total_nodes}</h2>
                  </div>

                  <div className="stat-card">
                    <Activity />
                    <p>Total Connections</p>
                    <h2>{networkData.total_connections}</h2>
                  </div>

                </section>

                <div className="recommendation">
                  <h3>Most Connected Product-Region Nodes</h3>

                  {networkData.most_connected_nodes?.map(
                    (item, index) => (
                      <div
                        className="network-node"
                        key={index}
                      >
                        <p>
                          <strong>
                            {index + 1}. {item.node}
                          </strong>
                        </p>

                        <span>
                          Connections: {item.connections}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </>
            )}

          </section>
        )}


        {/* ====================================== */}
        {/* AI RECOMMENDATIONS PAGE */}
        {/* ====================================== */}

        {activePage === "AI Recommendations" && (

          <section className="overview-section">

            <div className="recommendation-header">

              <div>
                <h2>AI-Powered Recommendations</h2>

                <p>
                  Actionable insights based on demand forecasting,
                  network analysis and anomaly detection.
                </p>
              </div>

              <button
                onClick={handleRefreshRecommendations}
                disabled={recommendationLoading}
                className="predict-button refresh-button"
              >
                <RefreshCw
                  size={17}
                  className={
                    recommendationLoading ? "spin-icon" : ""
                  }
                />

                {recommendationLoading
                  ? "Generating..."
                  : "Refresh Recommendations"}
              </button>

            </div>

            {recommendationError && (
              <p className="error-message">
                {recommendationError}
              </p>
            )}

            {recommendationLoading && (
              <p>Analyzing supply chain data...</p>
            )}

            {!recommendationLoading &&
              recommendations.length > 0 && (

                <div className="recommendation-list">

                  {recommendations.map((item, index) => {

                    const PriorityIcon =
                      getPriorityIcon(item.priority);

                    return (
                      <div
                        className="recommendation"
                        key={index}
                      >
                        <div className="recommendation-title">

                          <h3>{item.category}</h3>

                          <span
                            className={`priority-badge ${getPriorityClass(
                              item.priority
                            )}`}
                          >
                            <PriorityIcon size={14} />
                            {item.priority} Priority
                          </span>

                        </div>

                        <p>{item.recommendation}</p>

                      </div>
                    );
                  })}

                </div>
              )}

            {!recommendationLoading &&
              Object.keys(anomalyAnalysis).length > 0 && (

                <div className="recommendation anomaly-insights">

                  <div className="recommendation-title">

                    <div>
                      <h3>
                        <BarChart3 size={20} />
                        Demand Anomaly Insights
                      </h3>

                      <p>
                        Explainable analysis from the
                        Isolation Forest model.
                      </p>
                    </div>

                    <span
                      className={`priority-badge ${
                        anomalyAnalysis.anomaly_status ===
                        "Anomaly Detected"
                          ? "high"
                          : "low"
                      }`}
                    >
                      {anomalyAnalysis.anomaly_status ===
                      "Anomaly Detected"
                        ? <AlertTriangle size={14} />
                        : <CheckCircle size={14} />}

                      {anomalyAnalysis.anomaly_status}
                    </span>

                  </div>

                  {anomalyAnalysis.latest_daily_demand !==
                  undefined ? (

                    <>

                      <div className="stats-grid anomaly-metrics">

                        <div className="stat-card">
                          <TrendingUp />
                          <p>Latest Daily Demand</p>

                          <h2>
                            {formatMetric(
                              anomalyAnalysis.latest_daily_demand
                            )}
                          </h2>

                          <span>Units</span>
                        </div>

                        <div className="stat-card">
                          <Activity />
                          <p>Previous Day Demand</p>

                          <h2>
                            {formatMetric(
                              anomalyAnalysis.previous_day_demand
                            )}
                          </h2>

                          <span>Units</span>
                        </div>

                        <div className="stat-card">
                          <BarChart3 />
                          <p>7-Day Average</p>

                          <h2>
                            {formatMetric(
                              anomalyAnalysis.seven_day_average
                            )}
                          </h2>

                          <span>Units</span>
                        </div>

                        <div className="stat-card">
                          <Activity />
                          <p>7-Day Standard Deviation</p>

                          <h2>
                            {formatMetric(
                              anomalyAnalysis.seven_day_std
                            )}
                          </h2>

                          <span>Demand variation</span>
                        </div>

                        <div className="stat-card">
                          <BrainCircuit />
                          <p>Isolation Forest Score</p>

                          <h2>
                            {formatMetric(
                              anomalyAnalysis.anomaly_score
                            )}
                          </h2>

                          <span>Decision function score</span>
                        </div>

                      </div>

                      <div className="anomaly-date">
                        <CalendarDays size={17} />

                        <span>
                          Historical Analysis Date:{" "}
                          {anomalyAnalysis.analysis_date ||
                            "Unavailable"}
                        </span>
                      </div>

                      <div className="anomaly-explanation">

                        <h4>Model Explanation</h4>

                        <p>
                          {anomalyAnalysis.anomaly_status ===
                          "Anomaly Detected"
                            ? "The Isolation Forest model identified unusual demand behavior in the latest historical record. Review demand changes and inventory movement."
                            : "The Isolation Forest model classified the latest historical demand record as normal. Continue monitoring demand patterns for unusual changes."}
                        </p>

                        <p>
                          The anomaly score is a decision-function
                          value, not a probability or confidence
                          percentage.
                        </p>

                      </div>

                    </>

                  ) : (

                    <p>
                      {anomalyAnalysis.message ||
                        "Anomaly metrics are not currently available."}
                    </p>

                  )}

                </div>
              )}

            {!recommendationLoading &&
              recommendations.length === 0 &&
              !recommendationError && (

                <div className="recommendation empty-recommendations">

                  <Lightbulb size={28} />

                  <h3>No Recommendations Available</h3>

                  <p>
                    There are currently no recommendations
                    to display.
                  </p>

                </div>
              )}

          </section>
        )}


        {/* ====================================== */}
        {/* MULTI-AGENT AI PAGE */}
        {/* ====================================== */}

        {activePage === "AI Agents" && (

          <section className="overview-section">

            <div className="recommendation-header">

              <div>
                <h2>Multi-Agent AI Intelligence</h2>

                <p>
                  Collaborative supply chain analysis powered by
                  LangGraph, Gemini and Machine Learning.
                </p>
              </div>

              <button
                onClick={handleRunAgents}
                disabled={agentLoading}
                className="predict-button"
              >
                <BrainCircuit size={17} />

                {agentLoading
                  ? "Agents Analyzing..."
                  : "Run AI Analysis"}
              </button>

            </div>


            <div className="recommendation">

              <h3>AI Agent Workflow</h3>

              <p>
                Demand Analyst → Risk Analyst →
                Inventory Planner → Final Report
              </p>

              <p>
                Each agent analyzes supply chain information
                using machine learning predictions and Gemini.
              </p>

              <p>
                The demand forecast uses historical data through
                October 2, 2017. It is not a real-time forecast.
              </p>

            </div>


            {agentError && (
              <p className="error-message">
                {agentError}
              </p>
            )}


            {agentLoading && (
              <div className="recommendation">
                <h3>Running AI Agents...</h3>

                <p>
                  Demand Analyst, Risk Analyst and Inventory
                  Planning agents are processing the data.
                </p>
              </div>
            )}


            {agentReport && !agentLoading && (

              <div className="recommendation-list">

                {/* DEMAND AGENT */}
                <div className="recommendation">

                  <div className="recommendation-title">
                    <h3>
                      <TrendingUp size={20} />
                      Demand Analyst Agent
                    </h3>
                  </div>

                  {agentReport.demand?.error ? (

                    <p className="error-message">
                      {agentReport.demand.error}
                    </p>

                  ) : (

                    <>
                      <div className="stats-grid">

                        <div className="stat-card">
                          <Package />
                          <p>Product ID</p>

                          <h2>
                            {agentReport.demand?.product_id}
                          </h2>
                        </div>

                        <div className="stat-card">
                          <TrendingUp />
                          <p>Predicted Demand</p>

                          <h2>
                            {agentReport.demand?.predicted_demand}
                          </h2>

                          <span>Units</span>
                        </div>

                      </div>

                      <p>
                        Historical Data Through:{" "}
                        {agentReport.demand?.historical_data_through}
                      </p>

                      <h4>AI Analysis</h4>

                      <p>
                        {agentReport.demand?.analysis}
                      </p>
                    </>
                  )}

                </div>


                {/* RISK AGENT */}
                <div className="recommendation">

                  <div className="recommendation-title">
                    <h3>
                      <Truck size={20} />
                      Risk Analyst Agent
                    </h3>
                  </div>

                  {agentReport.delivery_risk?.status ===
                  "Skipped" ? (

                    <p>
                      {agentReport.delivery_risk.message}
                    </p>

                  ) : agentReport.delivery_risk?.error ? (

                    <p className="error-message">
                      {agentReport.delivery_risk.error}
                    </p>

                  ) : (

                    <>
                      <h4>Shipment Risk Analysis</h4>

                      <p>
                        Risk Status:{" "}
                        {agentReport.delivery_risk?.prediction?.risk_status}
                      </p>

                      <p>
                        Risk Probability:{" "}
                        {agentReport.delivery_risk?.prediction?.risk_percentage}%
                      </p>

                      <p>
                        {agentReport.delivery_risk?.analysis ||
                          "Risk analysis unavailable."}
                      </p>
                    </>
                  )}

                </div>


                {/* INVENTORY AGENT */}
                <div className="recommendation">

                  <div className="recommendation-title">
                    <h3>
                      <Package size={20} />
                      Inventory Planning Agent
                    </h3>
                  </div>

                  {agentReport.inventory?.error ? (

                    <p className="error-message">
                      {agentReport.inventory.error}
                    </p>

                  ) : (

                    <>
                      <div className="stats-grid">

                        <div className="stat-card">
                          <TrendingUp />
                          <p>Seven-Day Total Demand</p>

                          <h2>
                            {agentReport.inventory?.seven_day_total_demand}
                          </h2>

                          <span>Units</span>
                        </div>

                        <div className="stat-card">
                          <Activity />
                          <p>Average Daily Demand</p>

                          <h2>
                            {agentReport.inventory?.average_daily_demand}
                          </h2>

                          <span>Units</span>
                        </div>

                      </div>

                      <h4>AI Analysis</h4>

                      <p>
                        {agentReport.inventory?.analysis}
                      </p>
                    </>
                  )}

                </div>


                {/* FINAL REPORT */}
                <div className="recommendation">

                  <div className="recommendation-title">
                    <h3>
                      <BrainCircuit size={20} />
                      Combined AI Intelligence Report
                    </h3>

                    <span className="priority-badge low">
                      Workflow Completed
                    </span>
                  </div>

                  <p>
                    Project: {agentReport.project}
                  </p>

                  <p>
                    The LangGraph workflow collected the outputs
                    of the Demand Analyst, Risk Analyst and
                    Inventory Planning agents.
                  </p>

                  <p>
                    Review the individual analyses above before
                    making operational decisions.
                  </p>

                </div>

              </div>
            )}

          </section>
        )}


        {/* ====================================== */}
        {/* INVENTORY MANAGEMENT PAGE */}
        {/* ====================================== */}

        {activePage === "Inventory Management" && (

          <section className="overview-section">

            <div className="recommendation-header">

              <div>
                <h2>Inventory Management</h2>

                <p>
                  Track stock levels and review demand-based reorder
                  recommendations.
                </p>
              </div>

              <button
                onClick={handleLoadInventory}
                disabled={inventoryLoading}
                className="predict-button refresh-button"
              >
                <RefreshCw
                  size={17}
                  className={
                    inventoryLoading ? "spin-icon" : ""
                  }
                />

                {inventoryLoading
                  ? "Refreshing..."
                  : "Refresh Inventory"}
              </button>

            </div>


            {inventoryError && (
              <p className="error-message">
                {inventoryError}
              </p>
            )}

            {inventoryMessage && (
              <p className="success-message">
                {inventoryMessage}
              </p>
            )}


            {/* INVENTORY STATISTICS */}

            <div className="stats-grid">

              <div className="stat-card">
                <Package />
                <p>Total Inventory Items</p>
                <h2>{inventoryItems.length}</h2>
                <span>Registered products</span>
              </div>

              <div className="stat-card">
                <AlertTriangle />
                <p>Items Requiring Reorder</p>

                <h2>
                  {inventoryAnalysis.filter(
                    (item) => item.reorder_required
                  ).length}
                </h2>

                <span>Based on current forecast</span>
              </div>

              <div className="stat-card">
                <CheckCircle />
                <p>Healthy Stock Items</p>

                <h2>
                  {inventoryAnalysis.filter(
                    (item) => item.status === "Healthy"
                  ).length}
                </h2>

                <span>Above reorder threshold</span>
              </div>

            </div>


            {/* ADD INVENTORY PRODUCT */}

            <div className="recommendation">

              <h3>Add Inventory Product</h3>

              <form onSubmit={handleAddInventory}>

                <div className="stats-grid">

                  <div className="form-group">
                    <label>Product ID</label>

                    <input
                      type="text"
                      value={inventoryForm.product_id}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          product_id: event.target.value
                        }))
                      }
                      placeholder="Example: 365.0"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>Product Name</label>

                    <input
                      type="text"
                      value={inventoryForm.product_name}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          product_name: event.target.value
                        }))
                      }
                      placeholder="Enter product name"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>Current Stock</label>

                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={inventoryForm.current_stock}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          current_stock: event.target.value
                        }))
                      }
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>Reorder Level</label>

                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={inventoryForm.reorder_level}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          reorder_level: event.target.value
                        }))
                      }
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>Lead Time (Days)</label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={inventoryForm.lead_time_days}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          lead_time_days: event.target.value
                        }))
                      }
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>Buffer Days</label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={inventoryForm.buffer_days}
                      onChange={(event) =>
                        setInventoryForm((previous) => ({
                          ...previous,
                          buffer_days: event.target.value
                        }))
                      }
                      required
                    />
                  </div>

                </div>


                <button
                  type="submit"
                  disabled={inventoryLoading}
                  className="predict-button"
                >
                  {inventoryLoading
                    ? "Saving..."
                    : "Add Inventory Item"}
                </button>

              </form>

            </div>


            {/* CURRENT INVENTORY TABLE */}

            <div className="recommendation">

              <h3>Current Inventory</h3>

              {inventoryItems.length > 0 ? (

                <div className="table-responsive">

                  <table>

                    <thead>
                      <tr>
                        <th>Product ID</th>
                        <th>Product Name</th>
                        <th>Current Stock</th>
                        <th>Reorder Level</th>
                        <th>Lead Time</th>
                        <th>Update Stock</th>
                      </tr>
                    </thead>

                    <tbody>

                      {inventoryItems.map((item) => (

                        <tr key={item.product_id}>

                          <td>{item.product_id}</td>

                          <td>{item.product_name}</td>

                          <td>{item.current_stock}</td>

                          <td>{item.reorder_level}</td>

                          <td>{item.lead_time_days} days</td>

                          <td>

                            <div className="stock-update-control">

                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={
                                  stockUpdates[item.product_id] ??
                                  item.current_stock
                                }
                                onChange={(event) =>
                                  setStockUpdates((previous) => ({
                                    ...previous,
                                    [item.product_id]: event.target.value
                                  }))
                                }
                              />

                              <button
                                type="button"
                                className="predict-button"
                                disabled={inventoryLoading}
                                onClick={() =>
                                  handleUpdateStock(
                                    item.product_id,
                                    item.current_stock
                                  )
                                }
                              >
                                Update
                              </button>

                            </div>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              ) : (

                <p>No inventory products have been added yet.</p>

              )}

            </div>


            {/* AI INVENTORY ANALYSIS */}

            <div className="recommendation">

              <div className="recommendation-header">

                <div>
                  <h3>AI Inventory Analysis</h3>

                  <p>
                    Reorder suggestions calculated from the configured
                    demand forecast and inventory settings.
                  </p>
                </div>

              </div>


              {inventoryAnalysis.length > 0 ? (

                <div className="table-responsive">

                  <table>

                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Average Daily Demand</th>
                        <th>Safety Stock</th>
                        <th>Reorder Point</th>
                        <th>Days Remaining</th>
                        <th>Status</th>
                        <th>Suggested Reorder</th>
                      </tr>
                    </thead>

                    <tbody>

                      {inventoryAnalysis.map((item) => (

                        <tr key={item.product_id}>

                          <td>{item.product_name}</td>

                          <td>{item.average_daily_demand}</td>

                          <td>{item.safety_stock}</td>

                          <td>{item.reorder_point}</td>

                          <td>
                            {item.days_remaining === null
                              ? "Unavailable"
                              : `${item.days_remaining} days`}
                          </td>

                          <td>

                            <span
                              className={`priority-badge ${
                                item.status === "Healthy"
                                  ? "low"
                                  : item.status.startsWith("Critical")
                                    ? "high"
                                    : "medium"
                              }`}
                            >
                              {item.status}
                            </span>

                          </td>

                          <td>
                            {item.suggested_reorder_quantity} units
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              ) : (

                <p>
                  Inventory analysis is not available. Add an inventory
                  item and refresh the analysis.
                </p>

              )}


              <p className="muted-note">
                Note: Current inventory analysis uses the project's
                selected-product historical demand forecast. It is a
                prototype calculation, not a live multi-product demand
                forecast.
              </p>

            </div>

          </section>

        )}


        {/* ====================================== */}
        {/* MODEL PERFORMANCE PAGE */}
        {/* ====================================== */}

        {activePage === "Model Performance" && (

          <section className="overview-section">

            <div className="recommendation-header">

              <div>
                <h2>Model Performance Evaluation</h2>

                <p>
                  Compare XGBoost and Random Forest using
                  classification evaluation metrics.
                </p>
              </div>

              <button
                onClick={handleLoadModelEvaluation}
                disabled={modelEvaluationLoading}
                className="predict-button refresh-button"
              >
                <RefreshCw
                  size={17}
                  className={
                    modelEvaluationLoading ? "spin-icon" : ""
                  }
                />

                {modelEvaluationLoading
                  ? "Loading..."
                  : "Refresh Evaluation"}
              </button>

            </div>


            {modelEvaluationError && (
              <p className="error-message">
                {modelEvaluationError}
              </p>
            )}


            {modelEvaluationLoading && (
              <div className="recommendation">
                <p>Loading model evaluation report...</p>
              </div>
            )}


            {!modelEvaluationLoading &&
              modelEvaluation && (

                <>

                  {["XGBoost", "Random Forest"].map((modelName) => {

                    const metrics = modelEvaluation[modelName];

                    if (!metrics) return null;

                    const metricValues = [
                      ["Accuracy", metrics.accuracy],
                      ["Precision", metrics.precision],
                      ["Recall", metrics.recall],
                      ["F1 Score", metrics.f1_score ?? metrics.f1],
                      ["ROC-AUC", metrics.roc_auc]
                    ];

                    return (

                      <div
                        className="recommendation"
                        key={modelName}
                      >

                        <h3>{modelName}</h3>

                        <div className="stats-grid">

                          {metricValues.map(([label, value]) => (

                            <div
                              className="stat-card"
                              key={label}
                            >
                              <BarChart3 />

                              <p>{label}</p>

                              <h2>
                                {value !== undefined && value !== null
                                  ? `${(Number(value) * 100).toFixed(2)}%`
                                  : "Unavailable"}
                              </h2>

                            </div>

                          ))}

                        </div>


                        <h4>Confusion Matrix</h4>

                        {metrics.confusion_matrix && (

                          <div className="table-responsive">

                            <table>

                              <thead>
                                <tr>
                                  <th>Actual / Predicted</th>
                                  <th>On-Time (0)</th>
                                  <th>Late (1)</th>
                                </tr>
                              </thead>

                              <tbody>

                                <tr>
                                  <th>On-Time (0)</th>

                                  <td>
                                    {metrics.confusion_matrix[0][0]}
                                  </td>

                                  <td>
                                    {metrics.confusion_matrix[0][1]}
                                  </td>
                                </tr>

                                <tr>
                                  <th>Late (1)</th>

                                  <td>
                                    {metrics.confusion_matrix[1][0]}
                                  </td>

                                  <td>
                                    {metrics.confusion_matrix[1][1]}
                                  </td>
                                </tr>

                              </tbody>

                            </table>

                          </div>
                        )}

                      </div>

                    );

                  })}


                  <p className="muted-note">
                    Note: These are preliminary grouped-split evaluation
                    results. Overlap with the original model training
                    data has not yet been verified.
                  </p>

                </>

              )}


            {!modelEvaluationLoading &&
              !modelEvaluation &&
              !modelEvaluationError && (

                <div className="recommendation">
                  <p>
                    Model evaluation report is not available yet.
                  </p>
                </div>

              )}

          </section>

        )}

      </main>

    </div>

  );

}

export default App;
