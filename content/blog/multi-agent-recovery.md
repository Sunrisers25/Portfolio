---
title: Designing a Multi-Agent Schedule Recovery Workflow
summary: Separate detection, planning, constraint checking, and notification in a campus scheduling system.
category: AI Systems
date: 2026-12-25
draft: true
---

## Start with explicit constraints

Record which classes, faculty members, and rooms are affected. Validate candidates against room availability, instructor assignments, and timetable conflicts before presenting a recovery plan.

## Keep planning and execution separate

A scheduling agent can propose alternatives while a distinct validation step checks them. Display the constraints satisfied by each proposal, show any unresolved conflicts, and route a selected proposal to the appropriate reviewer before sending notifications.

## Measure the workflow

Choose test scenarios that include faculty absence, a room conflict, and multiple concurrent disruptions. Record whether each scenario produces a valid plan, how long it takes, and which cases still require human intervention.
