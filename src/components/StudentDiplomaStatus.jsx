import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Chip,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    CircularProgress
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import { authFetch } from '../utils/api';

function StudentDiplomaStatus({ studentId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!studentId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        authFetch(`/diplomas/student/${studentId}`)
            .then(res => {
                if (!res.ok) throw new Error(res.statusText);
                return res.json();
            })
            .then(data => {
                setData(data);
                setError(null);
            })
            .catch(err => {
                console.error("Error fetching diploma status:", err);
                setError("Impossible de charger le statut du diplôme.");
            })
            .finally(() => setLoading(false));
    }, [studentId]);

    if (loading) return <CircularProgress size={24} sx={{ color: '#61dafb' }} />;
    if (error) return <Typography color="error">{error}</Typography>;
    if (!data) return <Typography color="textSecondary">Aucun diplôme associé.</Typography>;

    return (
        <Paper sx={{ p: 3, bgcolor: '#2d2d2d', color: '#e0e0e0', mt: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" sx={{ color: '#61dafb' }}>
                    Résultat du Diplôme : {data.diplomaName}
                </Typography>
                <Chip
                    icon={data.validated ? <CheckCircleIcon /> : <CancelIcon />}
                    label={data.validated ? "DIPLÔME VALIDÉ" : "NON VALIDÉ"}
                    color={data.validated ? "success" : "error"}
                    sx={{ fontWeight: 'bold', fontSize: '1rem', height: 40, px: 1 }}
                />
            </Box>

            <Box sx={{ mt: 2 }}>
                {data.ues.map((ue, idx) => (
                    <Accordion key={idx} sx={{ bgcolor: '#333', color: '#e0e0e0', mb: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#aaa' }} />}>
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between', pr: 2 }}>
                                <Typography variant="h6">{ue.ueName}</Typography>
                                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                    <Typography>Moyenne : <span style={{ fontWeight: 'bold', color: ue.average >= 10 ? '#4caf50' : '#ff5252' }}>{ue.average.toFixed(2)}/20</span></Typography>
                                    <Chip
                                        size="small"
                                        label={ue.validated ? "Validé" : (ue.eliminatoryHit ? "Note Éliminatoire" : "Moyenne Insuffisante")}
                                        color={ue.validated ? "success" : "error"}
                                    />
                                </div>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ color: '#61dafb' }}>Matière</TableCell>
                                        <TableCell sx={{ color: '#61dafb' }}>Code</TableCell>
                                        <TableCell sx={{ color: '#61dafb' }}>Moyenne</TableCell>
                                        <TableCell sx={{ color: '#61dafb' }}>Seuil Éliminatoire</TableCell>
                                        <TableCell sx={{ color: '#61dafb' }}>Statut</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {ue.details.map((course, cIdx) => (
                                        <TableRow key={cIdx}>
                                            <TableCell sx={{ color: '#e0e0e0' }}>{course.course.name}</TableCell>
                                            <TableCell sx={{ color: '#aaa' }}>{course.course.code}</TableCell>
                                            <TableCell sx={{ color: '#e0e0e0' }}>{course.average.toFixed(2)}</TableCell>
                                            <TableCell sx={{ color: '#aaa' }}>{course.course.eliminatoryGrade}</TableCell>
                                            <TableCell>
                                                {course.isEliminated ? (
                                                    <Chip label="Éliminé" size="small" color="error" variant="outlined" />
                                                ) : (
                                                    <span style={{ color: '#4caf50' }}>OK</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Box>
        </Paper>
    );
}

export default StudentDiplomaStatus;
