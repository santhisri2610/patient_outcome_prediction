import torch

def build_graph_from_patient(data: dict):
    """
    Convert patient data to graph format for GAT
    """

    # Select numeric features (keep SAME order always)
    features = [
        float(data.get("age", 0)),
        float(data.get("heart_rate", 0)),
        float(data.get("systolic_bp", 0)),
        float(data.get("respiratory_rate", 0)),
        float(data.get("oxygen_level", 0)),
        float(data.get("temperature", 0)),
    ]

    # Normalize lightly (VERY important)
    features = torch.tensor(features, dtype=torch.float).unsqueeze(1)
    features = features / features.max().clamp(min=1.0)

    num_nodes = features.size(0)

    # Fully connected graph
    edge_index = []
    for i in range(num_nodes):
        for j in range(num_nodes):
            if i != j:
                edge_index.append([i, j])

    edge_index = torch.tensor(edge_index, dtype=torch.long).t().contiguous()

    return features, edge_index
