import os
CASSANDRA_HOST = os.getenv("CASSANDRA_HOST", "localhost").split(",")
CASSANDRA_PORT = int(os.getenv("CASSANDRA_PORT", 9042))
KEYSPACE = os.getenv("KEYSPACE", "iot")
APP_PORT = int(os.getenv("APP_PORT", 8000))
STARTUP_MAX_ATTEMPTS = int(os.getenv("STARTUP_MAX_ATTEMPTS", 40))
STARTUP_RETRY_DELAY = int(os.getenv("STARTUP_RETRY_DELAY", 3))