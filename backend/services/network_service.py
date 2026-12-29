from backend.services.model_loader import models


def get_network_analysis():
    graph = models["network"]

    total_nodes = graph.number_of_nodes()
    total_edges = graph.number_of_edges()

    top_nodes = sorted(
        graph.degree(),
        key=lambda x: x[1],
        reverse=True
    )[:10]

    important_nodes = [
        {
            "node": str(node),
            "connections": int(degree)
        }
        for node, degree in top_nodes
    ]

    return {
        "total_nodes": total_nodes,
        "total_connections": total_edges,
        "most_connected_nodes": important_nodes,
        "network_type": "Product-Region Network"
    }