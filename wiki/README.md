# NEXUS Wiki

Welcome to the NEXUS documentation hub. This wiki provides comprehensive guides for developers of all experience levels.

## Quick Navigation

### 🚀 Getting Started

- **New to NEXUS?** Start here: [Onboarding Guide](1-onboarding.md)
- **Want to understand the system?** Read: [Architecture Overview](2-architecture.md)
- **Understanding data flows?** See: [Data Flow Guide](3-data-flow.md)

### 📚 Detailed Guides

- **Service Documentation**: [Platform Core](services/platform-core.md) | [Event Gateway](services/event-gateway.md) | [Orchestrator](services/orchestrator.md)
- **Client SDKs**: [TypeScript SDK](services/sdk-ts.md) | [Python SDK](services/sdk-py.md)
- **Schemas & Contracts**: [Contracts Reference](services/contracts.md)

### 🔧 Developer Resources

- **API Reference**: [Complete Endpoint Documentation](4-api-reference.md)
- **Integration Guide**: [Extending NEXUS](5-integration-guide.md)
- **Common Workflows**: [Step-by-Step Tasks](6-common-workflows.md)

### ⚙️ Operations & Troubleshooting

- **Local Development**: [Development Setup & Best Practices](7-development.md)
- **Troubleshooting**: [Common Issues & Solutions](8-troubleshooting.md)
- **Deployment**: [Deployment Procedures](9-deployment.md)

## Guide Levels

Each guide is written for multiple audiences:

| For                   | Focus                                                        |
| --------------------- | ------------------------------------------------------------ |
| **Junior Developers** | Step-by-step explanations, examples, troubleshooting tips    |
| **Senior Developers** | Architecture decisions, extensibility, patterns, performance |

## Document Map

| File                     | Purpose                               | Read Time   |
| ------------------------ | ------------------------------------- | ----------- |
| `1-onboarding.md`        | Welcome packet for new developers     | 15 min      |
| `2-architecture.md`      | System design and service overview    | 20 min      |
| `3-data-flow.md`         | Understanding command and event flows | 15 min      |
| `services/*`             | Deep-dive into each service           | 10 min each |
| `4-api-reference.md`     | Complete API endpoint catalog         | 30 min      |
| `5-integration-guide.md` | How to extend NEXUS                   | 20 min      |
| `6-common-workflows.md`  | Practical examples and tasks          | 15 min      |
| `7-development.md`       | Local dev practices and tools         | 15 min      |
| `8-troubleshooting.md`   | Problem diagnosis and solutions       | 10 min      |
| `9-deployment.md`        | Deployment and operations             | 20 min      |

## Contributing to Wiki

When adding new documentation:

- Follow the writing style guide below
- Link related documents using "See Also" sections
- Include code examples when explaining patterns
- Test any commands before documenting them

### Writing Style Guide

**For Clarity:**

- Write active voice (✓ "The service listens" vs ✗ "listening is done")
- Use present tense for processes ("the orchestrator routes requests")
- Define acronyms on first mention ("NEXUS Event-Driven Unified System")
- Explain "why" before "what"

**For Code:**

- Use language-specific syntax highlighting (` ```typescript `, ` ```python `, etc.)
- Show inputs AND outputs for examples
- Reference file paths relative to project root

**For Organization:**

- Use consistent heading hierarchies
- Group related concepts with h3 subheadings
- Include "Next Steps" or "See Also" at section ends

---

**Last Updated:** March 31, 2026 | **Maintained By:** Team
