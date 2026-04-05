import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../config/agora';
import { 
    Box, Typography, Button, Container, Grid, Card, CardContent, 
    TextField, Dialog, DialogTitle, DialogContent, DialogActions, 
    IconButton, Avatar, Divider, Chip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

export default function Profile() {
    const [user] = useState(() => {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [profileData, setProfileData] = useState(null);
    const [roomIdToJoin, setRoomIdToJoin] = useState("");
    const [openSchedule, setOpenSchedule] = useState(false);
    const [newMeeting, setNewMeeting] = useState({ title: "", date: "" });
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return navigate("/");
        
        const parsed = JSON.parse(storedUser);


        axios.get(`${SERVER_URL}/api/profile/${parsed.id}`)
            .then(res => setProfileData(res.data))
            .catch(err => console.error(err));
    }, [navigate]);

    if (!user || !profileData) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><Typography>Loading premium experience...</Typography></Box>;

    const createMeeting = () => {
        const id = Math.random().toString(36).substring(2, 9);
        navigate(`/room/${id}`);
    };

    const joinMeeting = () => {
        if (roomIdToJoin) navigate(`/room/${roomIdToJoin}`);
    };

    const handleScheduleMeeting = () => {
        if (newMeeting.title && newMeeting.date) {
            // Mocking the update
            const updated = {
                ...profileData,
                upcomingMeetings: [...profileData.upcomingMeetings, { id: Math.random().toString(36).substr(2, 7), ...newMeeting }]
            };
            setProfileData(updated);
            setOpenSchedule(false);
            setNewMeeting({ title: "", date: "" });
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--bg)', color: 'white', pt: 4, pb: 8 }}>
            <Container maxWidth="lg">
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ width: 56, height: 56, bgcolor: 'var(--accent)', fontSize: '1.5rem' }}>{profileData.username[0]}</Avatar>
                        <Box>
                            <Typography variant="h4" sx={{ fontWeight: 800 }}>Welcome back,</Typography>
                            <Typography variant="h5" sx={{ color: 'var(--accent)', fontWeight: 600 }}>{profileData.username}</Typography>
                        </Box>
                    </Box>
                    <Button 
                        startIcon={<LogoutIcon />} 
                        onClick={() => { localStorage.removeItem("user"); navigate("/"); }}
                        sx={{ color: 'var(--danger)', border: '1px solid var(--danger)', borderRadius: '12px', px: 3 }}
                    >
                        Logout
                    </Button>
                </Box>

                <Grid container spacing={4} sx={{ mb: 8 }}>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ bgcolor: 'var(--accent)', borderRadius: '24px', height: '100%', boxShadow: '0 20px 40px rgba(139, 92, 246, 0.3)' }}>
                            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center', color: 'white' }}>
                                <VideoCallIcon sx={{ fontSize: '4rem', mb: 2 }} />
                                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Start a Meeting</Typography>
                                <Typography sx={{ mb: 4, opacity: 0.8 }}>Create an instant high-quality video conference room and invite anyone.</Typography>
                                <Button 
                                    variant="contained" 
                                    onClick={createMeeting}
                                    sx={{ bgcolor: 'white', color: 'var(--accent)', fontWeight: 700, borderRadius: '14px', px: 6, py: 1.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' } }}
                                >
                                    Start Now
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <Card className="glass" sx={{ borderRadius: '24px', flex: 1, p: 1 }}>
                                <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <LoginIcon sx={{ color: 'var(--success)' }} /> Join Meeting
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <TextField 
                                            fullWidth 
                                            placeholder="Room ID (e.g. xyz123)" 
                                            value={roomIdToJoin} 
                                            onChange={e => setRoomIdToJoin(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && joinMeeting()}
                                            sx={{ 
                                                '& .MuiOutlinedInput-root': { 
                                                    borderRadius: '14px', 
                                                    bgcolor: 'rgba(0,0,0,0.05)', 
                                                    color: 'black' 
                                                },
                                                '& .MuiOutlinedInput-notchedOutline': { 
                                                    border: '1px solid rgba(0,0,0,0.1)',
                                                    display: 'block' 
                                                }
                                            }}
                                        />
                                        <Button variant="contained" onClick={joinMeeting} sx={{ borderRadius: '14px', px: 4, bgcolor: 'var(--success)', color: 'white', fontWeight: 700, '&:hover': { bgcolor: '#059669' } }}>
                                            Join
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                            
                            <Card className="glass" sx={{ borderRadius: '24px', flex: 1, p: 1 }}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>Schedule Later</Typography>
                                        <Typography sx={{ opacity: 0.6, fontSize: '0.9rem' }}>Plan your future meetings</Typography>
                                    </Box>
                                    <IconButton onClick={() => setOpenSchedule(true)} sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: '12px', width: 60, height: 60 }}>
                                        <CalendarMonthIcon />
                                    </IconButton>
                                </CardContent>
                            </Card>
                        </Box>
                    </Grid>
                </Grid>

                {/* Scheduled Meetings */}
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Recent & Scheduled</Typography>
                <Grid container spacing={3}>
                    {profileData.upcomingMeetings.map(m => (
                        <Grid item xs={12} key={m.id}>
                            <Card className="glass" sx={{ borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', transition: '0.3s', '&:hover': { transform: 'translateY(-4px)', bgcolor: 'rgba(255,255,255,0.08)' } }}>
                                <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                        <Box sx={{ width: 60, height: 60, borderRadius: '16px', bgcolor: 'rgba(139, 92, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <CalendarMonthIcon sx={{ color: 'var(--accent)' }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{m.title}</Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.6 }}>{m.date}</Typography>
                                        </Box>
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button 
                                            variant="outlined" 
                                            onClick={() => navigate(`/room/${m.id}`)}
                                            sx={{ borderRadius: '10px', color: 'var(--accent)', border: '1px solid var(--accent)' }}
                                        >
                                            Join Room
                                        </Button>
                                        <Button 
                                            onClick={async () => {
                                                const url = `${window.location.origin}/room/${m.id}`;
                                                if (navigator.share) {
                                                    await navigator.share({ title: 'Join our meeting!', url: url });
                                                } else {
                                                    navigator.clipboard.writeText(url);
                                                    alert("Link copied!");
                                                }
                                            }}
                                            sx={{ color: 'rgba(255,255,255,0.4)', minWidth: 0, p: 1 }}
                                        >
                                            <ContentCopyIcon />
                                        </Button>
                                    </Box>
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                    {profileData.upcomingMeetings.length === 0 && (
                        <Grid item xs={12}>
                            <Box sx={{ p: 8, textAlign: 'center', border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '24px' }}>
                                <Typography sx={{ opacity: 0.4 }}>No meetings found.</Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </Container>

            {/* Schedule Modal */}
            <Dialog 
                open={openSchedule} 
                onClose={() => setOpenSchedule(false)}
                PaperProps={{ 
                    sx: { borderRadius: '24px', bgcolor: '#1e293b', color: 'white', minWidth: '400px', p: 2 } 
                }}
            >
                <DialogTitle sx={{ fontWeight: 700, fontSize: '1.5rem' }}>Schedule Meeting</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
                        <TextField 
                            fullWidth 
                            label="Meeting Title" 
                            variant="filled"
                            value={newMeeting.title}
                            onChange={e => setNewMeeting({...newMeeting, title: e.target.value})}
                            sx={{ bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '12px', input: { color: 'white' }, label: { color: 'rgba(255,255,255,0.5)' } }}
                        />
                        <TextField 
                            fullWidth 
                            type="datetime-local" 
                            label="Date & Time"
                            variant="filled"
                            InputLabelProps={{ shrink: true }}
                            value={newMeeting.date}
                            onChange={e => setNewMeeting({...newMeeting, date: e.target.value})}
                            sx={{ bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '12px', input: { color: 'white' }, label: { color: 'rgba(255,255,255,0.5)' } }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpenSchedule(false)} sx={{ color: 'rgba(255,255,255,0.5)' }}>Cancel</Button>
                    <Button variant="contained" onClick={handleScheduleMeeting} sx={{ bgcolor: 'var(--accent)', borderRadius: '10px', px: 4 }}>Schedule</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
