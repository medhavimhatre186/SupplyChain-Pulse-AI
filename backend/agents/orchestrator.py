
from typing import TypedDict, Any

from langgraph.graph import StateGraph, START, END

from backend.agents.demand_agent import analyze_demand
from backend.agents.risk_agent import analyze_delivery_risk
from backend.agents.inventory_agent import plan_inventory


class SupplyChainState(TypedDict, total=False):
    order_data: dict
    demand_analysis: dict
    risk_analysis: dict
    inventory_analysis: dict
    final_report: dict


# Agent 1: Demand Analyst
def demand_node(state: SupplyChainState):
    print("Running Demand Analyst Agent...")

    result = analyze_demand()

    return {
        "demand_analysis": result
    }


# Agent 2: Risk Analyst
def risk_node(state: SupplyChainState):
    print("Running Risk Analyst Agent...")

    order_data = state.get("order_data", {})

    if not order_data:
        return {
            "risk_analysis": {
                "agent": "Risk Analyst Agent",
                "status": "Skipped",
                "message": "No shipment data was provided."
            }
        }

    result = analyze_delivery_risk(order_data)

    return {
        "risk_analysis": result
    }


# Agent 3: Inventory Planning
def inventory_node(state: SupplyChainState):
    print("Running Inventory Planning Agent...")

    result = plan_inventory()

    return {
        "inventory_analysis": result
    }


# Final report node
def report_node(state: SupplyChainState):

    print("Combining agent results...")

    return {
        "final_report": {
            "project": "SupplyChain Pulse AI",
            "demand": state.get("demand_analysis", {}),
            "delivery_risk": state.get("risk_analysis", {}),
            "inventory": state.get("inventory_analysis", {})
        }
    }


# Build LangGraph workflow
workflow = StateGraph(SupplyChainState)

workflow.add_node("demand_analyst", demand_node)
workflow.add_node("risk_analyst", risk_node)
workflow.add_node("inventory_planner", inventory_node)
workflow.add_node("report_generator", report_node)

workflow.add_edge(START, "demand_analyst")
workflow.add_edge("demand_analyst", "risk_analyst")
workflow.add_edge("risk_analyst", "inventory_planner")
workflow.add_edge("inventory_planner", "report_generator")
workflow.add_edge("report_generator", END)

# Compile graph
supply_chain_graph = workflow.compile()


def run_supply_chain_agents(order_data=None):

    initial_state = {
        "order_data": order_data or {}
    }

    result = supply_chain_graph.invoke(initial_state)

    return result.get("final_report", {})
