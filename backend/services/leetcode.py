import requests

GRAPHQL_URL = "https://leetcode.com/graphql"


class LeetCodeClient:

    def __init__(self):
        self.url = GRAPHQL_URL
        self.session = requests.Session()
        self.session.headers.update({
            "Content-Type": "application/json",
            "Referer": "https://leetcode.com",
            "User-Agent": "Mozilla/5.0 (compatible; LeetCodeAICoach/1.0)"
        })

    def query(self, query, variables):

        response = self.session.post(
            self.url,
            json={
                "query": query,
                "variables": variables
            },
            timeout=10
        )

        response.raise_for_status()

        data = response.json()
        if not isinstance(data, dict) or "data" not in data:
            raise ValueError("Invalid response from LeetCode API")

        return data