from services.leetcode import LeetCodeClient

from graphql.profile_query import PROFILE_QUERY
from graphql.contest_query import CONTEST_QUERY
from graphql.contest_history_query import CONTEST_HISTORY_QUERY
from graphql.submission_calendar_query import SUBMISSION_CALENDAR_QUERY
from graphql.recent_submission_query import RECENT_SUBMISSION_QUERY
from graphql.badges_query import BADGES_QUERY
from graphql.topic_query import TOPIC_QUERY
from graphql.language_query import LANGUAGE_QUERY

client = LeetCodeClient()


def graphql(query, variables):

    result = client.query(query, variables)

    return result["data"]


# ==========================
# Individual Queries
# ==========================

def get_profile(username):

    return graphql(
        PROFILE_QUERY,
        {"username": username}
    )


def get_contest(username):

    return graphql(
        CONTEST_QUERY,
        {"username": username}
    )


def get_contest_history(username):

    return graphql(
        CONTEST_HISTORY_QUERY,
        {"username": username}
    )


def get_calendar(username):

    return graphql(
        SUBMISSION_CALENDAR_QUERY,
        {"username": username}
    )


def get_recent(username):

    return graphql(
        RECENT_SUBMISSION_QUERY,
        {"username": username}
    )


def get_badges(username):

    return graphql(
        BADGES_QUERY,
        {"username": username}
    )


def get_topics(username):

    return graphql(
        TOPIC_QUERY,
        {"username": username}
    )


def get_languages(username):

    return graphql(
        LANGUAGE_QUERY,
        {"username": username}
    )


# ==========================
# Complete Dashboard
# ==========================

def get_dashboard(username):

    return {

        "profile": get_profile(username),

        "contest": get_contest(username),

        "history": get_contest_history(username),

        "calendar": get_calendar(username),

        "recent": get_recent(username),

        "badges": get_badges(username),

        "topics": get_topics(username),

        "languages": get_languages(username)

    }