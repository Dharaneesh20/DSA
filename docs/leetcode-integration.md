# LeetCode Integration Investigation & Fallback Policy

## Findings

1. **No Official Public API**: LeetCode does not offer an official public REST/GraphQL developer API, OAuth flow, or documented third-party integration program.
2. **Terms of Service & Anti-Abuse**: Unofficial community wrappers rely on reverse-engineered internal GraphQL endpoints (`leetcode.com/graphql`) or extracting browser session cookies (`LEETCODE_SESSION`, `csrftoken`), which is unsupported and risks rate limiting or account suspension under automated-access restrictions.
3. **Compliance Decision**: In accordance with DSA Mentor's application principles (*"Implement only integrations that are technically available and compliant with their terms"* and *"Never pretend that an external integration is working when it isn't"*), automated LeetCode account syncing and scraping are **intentionally omitted**.

## Implemented Compliant Fallback

- **Verified External Links**: Every curriculum lesson includes curated, canonical LeetCode problem URLs (`https://leetcode.com/problems/<slug>/`) with verified titles, difficulties, related concepts, and recommended order.
- **Manual Progress & Attempt Tracking**: Students record their own solved status (`Mark Solved`) and practice attempts (`Log Attempt`: Passed / Failed, duration, mistake tag) directly in MongoDB (`ProblemProgress` & `PerformanceEvent`), feeding the Phase 5 analytics engine without fabricating submissions or stats.
