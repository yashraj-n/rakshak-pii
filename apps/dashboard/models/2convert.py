from optimum.onnxruntime import ORTModelForSequenceClassification
from transformers import AutoTokenizer

print("Converting...")
model = ORTModelForSequenceClassification.from_pretrained(
    "huggingface/CodeBERTa-language-id",
    export=True,
)
tokenizer = AutoTokenizer.from_pretrained(
    "huggingface/CodeBERTa-language-id"
)
tokenizer.save_pretrained("CodeBERTa-language-id")
model.save_pretrained("CodeBERTa-language-id")