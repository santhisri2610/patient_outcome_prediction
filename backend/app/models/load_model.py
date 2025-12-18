# app/models/load_model.py

import torch
import torch.nn as nn
from torch_geometric.nn import GATConv

MODEL_PATH = r"D:\patient_outcome_prediction\backend\app\models\gatlstm_model.pth"

class GATLSTMModel(nn.Module):
    def __init__(self):
        super().__init__()

        # ✅ EXACT match to training
        self.gat = GATConv(
            in_channels=1,
            out_channels=64,
            heads=2,
            concat=False
        )

        self.lstm = nn.LSTM(
            input_size=64,
            hidden_size=64,
            batch_first=True
        )

        # Outputs
        self.fc_los = nn.Linear(64, 1)   # Regression
        self.fc_ihm = nn.Linear(64, 2)   # Classification

    def forward(self, x, edge_index):
        x = self.gat(x, edge_index)
        x = torch.relu(x)

        x = x.unsqueeze(0)  # (1, nodes, features)
        lstm_out, _ = self.lstm(x)
        last = lstm_out[:, -1, :]

        los = self.fc_los(last)
        ihm = self.fc_ihm(last)

        return los, ihm


_model = None

def get_model():
    global _model
    if _model is None:
        print("📂 Loading model from:", MODEL_PATH)
        _model = GATLSTMModel()
        _model.load_state_dict(
            torch.load(MODEL_PATH, map_location="cpu"),
            strict=False  # ← ignores extra edge_index safely
        )
        _model.eval()
        print("✅ GAT + LSTM model loaded successfully")
    return _model
