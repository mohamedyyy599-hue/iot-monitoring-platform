from cassandra.cluster import Cluster, NoHostAvailable
from cassandra import ConsistencyLevel
import time
import config

def connect_with_retry(hosts, port, keyspace):
    contact_points = [hosts] if isinstance(hosts, str) else hosts

    for attempt in range(config.STARTUP_MAX_ATTEMPTS):
        try:
            cluster = Cluster(contact_points=contact_points, port=port)
            session = cluster.connect(keyspace=keyspace)
            return session
        except Exception  as e:
            print(f"connection error: {e}, trying again in 5 seconds")
            time.sleep(config.STARTUP_RETRY_DELAY)

    raise ConnectionError("Cannot connect to the database.")


def ping() -> bool:
    """check of cassandra is working"""
    try:
        result = session.execute("SELECT now() FROM system.local")
        return True
    except Exception:
        return False

def insert_reading(sensor_id, reading_time, temperature, humidity):
    query_1 = "INSERT INTO readings_by_sensor(sensor_id, reading_time, temperature, humidity)" \
    "VALUES (%s, %s, %s, %s )"
    session.execute(query_1, (sensor_id, reading_time, temperature, humidity))
    query_2 = "INSERT INTO latest_sensor_state(sensor_id, last_reading_time, temperature, humidity)" \
    "VALUES (%s, %s, %s, %s )"
    session.execute(query_2,(sensor_id, reading_time, temperature, humidity) )


def get_all_sensors_state():
    query = "SELECT * FROM latest_sensor_state"
    rows = session.execute(query)
    return [dict(row._asdict()) for row in rows ]

def get_reading_for_sensor(sensor_id, limit):
    query = "SELECT * FROM readings_by_sensor WHERE sensor_id=%s LIMIT %s"
    rows = session.execute(query, (sensor_id,int(limit)))
    return [dict(row._asdict()) for row in rows]
session = connect_with_retry(config.CASSANDRA_HOST,config.CASSANDRA_PORT,config.KEYSPACE)




