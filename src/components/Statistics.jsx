import React, { useState, useEffect } from 'react';

function Statistics() {
  const [stats, setStats] = useState({
    averageGrades: 0,
    studentCount: 0,
    averagesPerCourse: [],
    studentRankings: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [avgRes, countRes, courseRes, rankRes] = await Promise.all([
        fetch('http://localhost:8010/api/statistics/average-grades'),
        fetch('http://localhost:8010/api/statistics/student-count'),
        fetch('http://localhost:8010/api/statistics/averages-per-course'),
        fetch('http://localhost:8010/api/statistics/student-rankings')
      ]);

      const avgData = await avgRes.json();
      const countData = await countRes.json();
      const courseData = await courseRes.json();
      const rankData = await rankRes.json();

      setStats({
        averageGrades: avgData.average,
        studentCount: countData.count,
        averagesPerCourse: courseData,
        studentRankings: rankData
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading statistics...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="statistics-container">
      <h1>Statistiques</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Moyenne des notes</h3>
          <p>{stats.averageGrades.toFixed(2)}</p>
        </div>

        <div className="stat-card">
          <h3>Nombre d'étudiants</h3>
          <p>{stats.studentCount}</p>
        </div>
      </div>

      <div className="stats-section">
        <h2>Moyennes par cours</h2>
        <table>
          <thead>
            <tr>
              <th>Cours</th>
              <th>Moyenne</th>
            </tr>
          </thead>
          <tbody>
            {stats.averagesPerCourse.map((course, index) => (
              <tr key={index}>
                <td>{course.courseName}</td>
                <td>{course.average.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="stats-section">
        <h2>Classement des étudiants</h2>
        <table>
          <thead>
            <tr>
              <th>Rang</th>
              <th>Étudiant</th>
              <th>Moyenne</th>
            </tr>
          </thead>
          <tbody>
            {stats.studentRankings.map((student, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td>{student.studentName}</td>
                <td>{student.average.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="export-section">
        <button onClick={exportToCSV} className="export-btn">Exporter en CSV</button>
      </div>
    </div>
  );
}

const exportToCSV = () => {
  window.open('http://localhost:8010/api/statistics/export-csv', '_blank');
};

export default Statistics;