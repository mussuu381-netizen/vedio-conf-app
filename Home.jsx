import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../config/agora';
import {
    Box, Typography, Button, Container, Grid, Card, CardContent,
    TextField, Avatar, Divider, Chip, Paper
} from '@mui/material';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import GroupsIcon from '@mui/icons-material/Groups';

export default function Home() {
    const [username, setUsername] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${SERVER_URL}/api/auth/login`, { username });
            localStorage.setItem("user", JSON.stringify(res.data.user));
            navigate("/profile");
        } catch (error) {
            console.error(error);
            alert("Connection error. Is the server running?");
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--bg)', color: 'white', overflow: 'hidden', position: 'relative' }}>
            {/* Background Gradients */}
            <Box sx={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0 }} />
            <Box sx={{ position: 'absolute', bottom: -100, left: -100, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pt: { xs: 8, md: 15 }, pb: 8 }}>
                <Grid container spacing={8} alignItems="center">
                    <Grid item xs={12} md={7}>
                        <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                            <Chip
                                label="v2.0 Beta"
                                sx={{ bgcolor: 'rgba(255,255,255,0.05)', color: 'var(--accent)', border: '1px solid rgba(139, 92, 246, 0.3)', fontWeight: 700, mb: 3 }}
                            />
                            <Typography variant="h1" sx={{ fontWeight: 900, fontSize: { xs: '3rem', md: '5rem' }, mb: 2, lineHeight: 1.1, letterSpacing: '-2px' }}>
                                Next-Gen <Typography component="span" variant="inherit" sx={{ background: 'linear-gradient(45deg, #8b5cf6, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Video Meetings</Typography>
                            </Typography>
                            <Typography variant="h5" sx={{ opacity: 0.6, maxWidth: 600, mb: 6, mx: { xs: 'auto', md: 0 }, lineHeight: 1.6 }}>
                                High-definition video conferencing, real-time chat, and seamless screen sharing for modern teams. Secure and fast.
                            </Typography>

                            <Grid container spacing={3} sx={{ mt: 4, visibility: { xs: 'hidden', sm: 'visible' } }}>
                                <Grid item xs={4}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <SecurityIcon sx={{ color: 'var(--accent)' }} />
                                        <Typography variant="body2" sx={{ fontWeight: 700 }}>End-to-End Encryption</Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={4}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <SpeedIcon sx={{ color: 'var(--success)' }} />
                                        <Typography variant="body2" sx={{ fontWeight: 700 }}>Low Latency (40ms)</Typography>
                                    </Box>
                                </Grid>
                                <Grid item xs={4}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <GroupsIcon sx={{ color: 'white' }} />
                                        <Typography variant="body2" sx={{ fontWeight: 700 }}>Support up to 100+ People</Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={5}>
                        <Paper elevation={0} sx={{ p: 1, borderRadius: '32px', bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>
                            <Card className="glass" sx={{ p: 3, borderRadius: '24px' }}>
                                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                                    <Avatar sx={{ width: 80, height: 80, bgcolor: 'var(--accent)', mx: 'auto', mb: 3 }}>
                                        <VideoCallIcon sx={{ fontSize: '2.5rem' }} />
                                    </Avatar>
                                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Get Started</Typography>
                                    <Typography variant="body2" sx={{ opacity: 0.5, mb: 4 }}>Enter your name to access your dashboard</Typography>

                                    <Box component="form" onSubmit={handleLogin} sx={{ display: 'grid', gap: 3 }}>
                                        <TextField 
                                            fullWidth 
                                            placeholder="Your full name" 
                                            value={username} 
                                            onChange={e => setUsername(e.target.value)}
                                            required
                                            sx={{ 
                                                '& .MuiOutlinedInput-root': { 
                                                    borderRadius: '16px', 
                                                    bgcolor: 'rgba(0,0,0,0.05)', 
                                                    color: 'black' 
                                                },
                                                '& .MuiOutlinedInput-notchedOutline': { 
                                                    border: '1px solid rgba(0,0,0,0.1) !important',
                                                    display: 'block !important'
                                                }
                                            }}
                                        />
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            type="submit"
                                            sx={{
                                                py: 2,
                                                borderRadius: '16px',
                                                bgcolor: 'var(--accent)',
                                                fontWeight: 800,
                                                fontSize: '1.1rem',
                                                boxShadow: '0 10px 20px rgba(139, 92, 246, 0.4)',
                                                '&:hover': { bgcolor: '#7c3aed' }
                                            }}
                                        >
                                            Continue
                                        </Button>
                                    </Box>

                                    <Box sx={{ mt: 5, display: 'flex', gap: 2, justifyContent: 'center' }}>
                                        {[1, 2, 3, 4].map(i => (
                                            <Avatar key={i} sx={{ width: 32, height: 32, border: '2px solid var(--bg)' }} src={`https://i.pravatar.cc/100?img=${i + 10}`} />
                                        ))}
                                        <Typography variant="caption" sx={{ ml: 1, opacity: 0.6, alignSelf: 'center' }}>+2k people joined today</Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}
