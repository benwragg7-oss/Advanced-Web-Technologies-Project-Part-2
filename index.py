from flask import Flask, render_template, jsonify, request
import sqlite3

app = Flask(__name__)

@app.route("/")
def index():
    return render_template('index.html')

@app.route("/Dashboard")
def dashboard():
    return render_template('dashboard.html')

@app.route("/About")
def about():
    return render_template('about.html')

@app.route("/FishCount")
def fish_count():

    year = request.args.get('year', 'all')

    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()

    if year == "all":
        cursor.execute("""
        SELECT SPECIES_NAME, SUM(FISH_COUNT)
        FROM fish_counts
        GROUP BY SPECIES_NAME
        HAVING SUM(FISH_COUNT) > 20
        ORDER BY SUM(FISH_COUNT) DESC
        LIMIT 100
    """)
    else:
        cursor.execute("""
        SELECT SPECIES_NAME, SUM(FISH_COUNT)
        FROM fish_counts
        WHERE EVENT_DATE_YEAR = ?
        GROUP BY SPECIES_NAME
        HAVING SUM(FISH_COUNT) > 20
        ORDER BY SUM(FISH_COUNT) DESC
        LIMIT 100
    """, (year,))
        
    data = cursor.fetchall()

    conn.close()

    return jsonify(data)

@app.route("/FishLength")
def fish_length():

    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()

    cursor.execute("""
    SELECT SPECIES_NAME, AVG(CASE WHEN substr(EVENT_DATE, -4) = '2024' THEN FISH_LENGTH END) - AVG(CASE WHEN substr(EVENT_DATE, -4) = '2007' THEN FISH_LENGTH END) AS length_difference
    FROM fish_lengths
    GROUP BY SPECIES_NAME
    HAVING AVG(CASE WHEN substr(EVENT_DATE, -4) = '2024' THEN FISH_LENGTH END) IS NOT NULL AND AVG(CASE WHEN substr(EVENT_DATE, -4) = '2007' THEN FISH_LENGTH END) IS NOT NULL
    ORDER BY length_difference DESC;
    """)

    data = cursor.fetchall()

    conn.close()

    return jsonify(data)

@app.route("/AverageFishLength")
def average_fish_length():

    year = request.args.get('year', 'all')

    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()

    if year == "all":
        cursor.execute("""
        SELECT fish_counts.SPECIES_NAME, SUM(fish_counts.FISH_COUNT), AVG(fish_lengths.FISH_LENGTH)
        FROM fish_counts
        LEFT JOIN (
            SELECT SPECIES_NAME, AVG(FISH_LENGTH) AS FISH_LENGTH
            FROM fish_lengths
            GROUP BY SPECIES_NAME
        ) AS fish_lengths
        ON fish_counts.SPECIES_NAME = fish_lengths.SPECIES_NAME
        GROUP BY fish_counts.SPECIES_NAME
        HAVING SUM(fish_counts.FISH_COUNT) > 20
        ORDER BY SUM(fish_counts.FISH_COUNT) DESC
        LIMIT 100
    """)
    else:
        cursor.execute("""
        SELECT fish_counts.SPECIES_NAME, SUM(fish_counts.FISH_COUNT), AVG(fish_lengths.FISH_LENGTH)
        FROM fish_counts
        LEFT JOIN (
            SELECT SPECIES_NAME, AVG(FISH_LENGTH) AS FISH_LENGTH
            FROM fish_lengths
            GROUP BY SPECIES_NAME
        ) AS fish_lengths
        ON fish_counts.SPECIES_NAME = fish_lengths.SPECIES_NAME
        WHERE fish_counts.EVENT_DATE_YEAR = ?
        GROUP BY fish_counts.SPECIES_NAME
        HAVING SUM(fish_counts.FISH_COUNT) > 20
        ORDER BY SUM(fish_counts.FISH_COUNT) DESC
        LIMIT 100
    """, (year,))
        
    data = cursor.fetchall()

    conn.close()

    return jsonify(data)

@app.route("/Table")
def table():
    return render_template('table.html')

@app.route("/Table/FishCountDatabase")
def FishCountDatabase():

    conn = sqlite3.connect("database.db")

    FishCountDatabase = conn.execute("""
        SELECT *
        FROM fish_counts
        """).fetchall()

    conn.close()
    return render_template('fish-count-database.html', FishCountDatabase=FishCountDatabase)


@app.route("/Table/FishLengthDatabase")
def FishLengthDatabase():
    conn = sqlite3.connect("database.db")

    FishLengthDatabase = conn.execute("""
        SELECT *
        FROM fish_lengths
        """).fetchall()

    conn.close()
    return render_template('fish-length-database.html', FishLengthDatabase=FishLengthDatabase)

@app.route("/Table/BulkMeasurementsDatabase")
def BulkMeasurementsDatabase():
    conn = sqlite3.connect("database.db")

    BulkMeasurementsDatabase = conn.execute("""
        SELECT *
        FROM bulk_measurements
        """).fetchall()

    conn.close()
    return render_template('bulk-measurements-database.html', BulkMeasurementsDatabase=BulkMeasurementsDatabase)

@app.route("/Table/FishSitesDatabase")
def FishSitesDatabase():
    conn = sqlite3.connect("database.db")

    rows = conn.execute("""
        SELECT *
        FROM fish_sites
        """).fetchall()

    conn.close()
    return render_template('fish-sites-database.html', rows=rows)
