import json

# This would ideally hit an external dictionary API or language model.
# A simplified local dictionary is mocked here:

mock_dict = {
    "artificial intelligence": "The simulation of human intelligence by machines.",
    "labels": "The target variable we want the model to predict.",
    "dimensionality": "The number of input variables or features in a dataset.",
    "overfitting": "When a model learns the training data too well, failing to generalize to new data."
}

def get_definition(word):
    """
    Retrieves definition for a difficult word.
    """
    word = word.lower().strip()
    return mock_dict.get(word, "Definition not found in local dictionary.")
