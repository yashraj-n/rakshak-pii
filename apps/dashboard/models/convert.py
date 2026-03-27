from optimum.onnxruntime import ORTModelForTokenClassification
from transformers import AutoTokenizer

print("Converting...")
model = ORTModelForTokenClassification.from_pretrained(
    "iiiorg/piiranha-v1-detect-personal-information",
    export=True,
)
tokenizer = AutoTokenizer.from_pretrained(
    "iiiorg/piiranha-v1-detect-personal-information"
)
tokenizer.save_pretrained("piiranha-v1-detect-personal-information")
model.save_pretrained("piiranha-v1-detect-personal-information")