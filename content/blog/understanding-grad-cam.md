---
title: Understanding Grad-CAM in a Chest X-ray Screening Prototype
summary: What a heatmap can tell you about a model and where its interpretation stops.
category: Explainable AI
date: 2026-12-25
draft: true
---

## Read the prediction and the heatmap together

A classification score summarizes the model output. Grad-CAM highlights regions that influenced a particular class score at a selected convolutional layer. Comparing the heatmap with the original image is the first step when inspecting a model response.

## Check for shortcuts

Compare examples with different acquisition settings and framing. A heatmap consistently concentrated on annotation text, scanner markers, or image borders would justify an investigation. Useful follow-up checks include comparing outputs after masking non-anatomical regions and evaluating performance across independent data splits.

## Separate explanation from validation

A plausible heatmap alone does not establish clinical accuracy. Document the evaluation sample, dataset provenance, class distributions, and uncertainty before making claims about performance. Visual explanations can guide model debugging while the application remains an educational prototype.
