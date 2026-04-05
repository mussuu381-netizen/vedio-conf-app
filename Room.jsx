import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import AgoraRTC, { 
    AgoraRTCProvider, 
    useLocalCameraTrack, 
    useLocalMicrophoneTrack, 
    usePublish, 
    useJoin, 
    useRemoteUsers, 
    RemoteUser,
    LocalVideoTrack,
    LocalAudioTrack
} from 'agora-rtc-react';
import { AGORA_APP_ID, SERVER_URL, rtcClient } from '../config/agora';
import Controls from '../components/Controls';
import Chat from '../components/Chat';
import RecordRTC from 'recordrtc';
import download from 'downloadjs';
import { Box, Typography, Button, Chip, Tabs, Tab, Avatar, IconButton, Tooltip, LinearProgress, Drawer } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MicOffIcon from '@mui/icons-material/MicOff';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ChatIcon from '@mui/icons-material/Chat';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

const generateId = () => Date.now() + Math.random();

function RoomInner() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user] = useState(() => {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored) : { id: Math.random().toString(36).substr(2, 6), username: "Guest" };
    });
    const [socket, setSocket] = useState(null);

    // Recording & Screen sharing state
    const [recorder, setRecorder] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [screenTrack, setScreenTrack] = useState(null);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    
    // Media States
    const [audioState, setAudioState] = useState(true);
    const [videoState, setVideoState] = useState(true);
    const [activeTab, setActiveTab] = useState('chat');
    const [messages, setMessages] = useState([]);
    const [participants, setParticipants] = useState([]);
    const [activeReactions, setActiveReactions] = useState([]);
    const [audioBlocked, setAudioBlocked] = useState(false);
    const [micLevel, setMicLevel] = useState(0);
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

    // Agora local tracks - Keep mic always on internally to avoid permission loops
    const { localMicrophoneTrack, error: micError } = useLocalMicrophoneTrack(true);
    const { localCameraTrack, error: camError } = useLocalCameraTrack(true);

    // Sync Mute state with the track
    useEffect(() => {
        if (localMicrophoneTrack) {
            localMicrophoneTrack.setMuted(!audioState).catch(e => console.error("Mic mute error:", e));
        }
    }, [audioState, localMicrophoneTrack]);

    useEffect(() => {
        if (localCameraTrack) {
            localCameraTrack.setMuted(!videoState).catch(e => console.error("Cam mute error:", e));
        }
    }, [videoState, localCameraTrack]);

    useEffect(() => {
        if (micError) console.error("Mic Error:", micError);
        if (camError) console.error("Cam Error:", camError);
    }, [micError, camError]);
    
    // Audio Level Meter
    useEffect(() => {
        if (!localMicrophoneTrack || !audioState) {
            Promise.resolve().then(() => setMicLevel(0));
            return;
        }
        const interval = setInterval(() => {
            const level = localMicrophoneTrack.getVolumeLevel();
            setMicLevel(level * 100);
        }, 300);
        return () => clearInterval(interval);
    }, [localMicrophoneTrack, audioState]);

    const tracksToPublish = useMemo(() => 
        [localMicrophoneTrack, isScreenSharing ? screenTrack : localCameraTrack].filter(Boolean), 
        [localMicrophoneTrack, isScreenSharing, screenTrack, localCameraTrack]
    );

    usePublish(tracksToPublish);

    useJoin({ appid: AGORA_APP_ID, channel: id, token: null, uid: null });
    const remoteUsers = useRemoteUsers();

    // Browser audio blocking detection
    useEffect(() => {
        const checkAudio = () => {
            // For Agora, we check if the SDK reports blocked state
            if (AgoraRTC.onAutoplayFailed) {
                AgoraRTC.onAutoplayFailed = () => setAudioBlocked(true);
            }
        };
        checkAudio();
    }, []);

    const resumeAudio = () => {
        remoteUsers.forEach(u => {
            if (u.hasAudio) u.audioTrack?.play();
        });
        setAudioBlocked(false);
    };

    useEffect(() => {
        const stored = localStorage.getItem("user");
        let parsed = user;
        if (stored) parsed = JSON.parse(stored);


        const newSocket = io(SERVER_URL, {
            transports: ['websocket', 'polling'],
            reconnectionAttributes: { roomId: id, userId: parsed.username }
        });
        
        newSocket.on("connect", () => {
            newSocket.emit("join-room", { roomId: id, userId: parsed.username });
        });

        newSocket.on("receive-message", (msg) => setMessages(prev => [...prev, msg]));
        newSocket.on("room-users", (users) => setParticipants(users));
        newSocket.on("user-connected", (uid) => {
            setMessages(prev => [...prev, { id: generateId(), sender: "System", text: `${uid} joined`, isSystem: true }]);
        });
        newSocket.on("user-disconnected", (uid) => {
            setMessages(prev => [...prev, { id: generateId(), sender: "System", text: `${uid} left`, isSystem: true }]);
        });

        newSocket.on("receive-reaction", (data) => {
            const reactionId = generateId();
            setActiveReactions(prev => [...prev, { ...data, id: reactionId }]);
            setTimeout(() => setActiveReactions(prev => prev.filter(r => r.id !== reactionId)), 3000);
        });

        Promise.resolve().then(() => setSocket(newSocket));
        return () => {
            newSocket.disconnect();
        };
    }, [id, user]);

    const toggleAudio = () => setAudioState(!audioState);
    const toggleVideo = () => setVideoState(!videoState);

    const toggleScreenShare = async () => {
        if (isScreenSharing) {
            screenTrack?.close();
            setScreenTrack(null);
            setIsScreenSharing(false);
            if (localCameraTrack && videoState) localCameraTrack.setEnabled(true);
        } else {
            try {
                const sTrack = await AgoraRTC.createScreenVideoTrack({}, "auto");
                const track = Array.isArray(sTrack) ? sTrack[0] : sTrack;
                setScreenTrack(track);
                setIsScreenSharing(true);
                track.on("track-ended", () => {
                    setIsScreenSharing(false);
                    setScreenTrack(null);
                    if (localCameraTrack && videoState) localCameraTrack.setEnabled(true);
                });
            } catch (err) { console.error(err); }
        }
    };

    const toggleRecording = async () => {
        if (isRecording && recorder) {
            recorder.stopRecording(() => {
                const blob = recorder.getBlob();
                download(blob, `meeting-${id}.webm`, "video/webm");
                setIsRecording(false);
                setRecorder(null);
            });
        } else {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
                const newRecorder = new RecordRTC(stream, { type: 'video' });
                newRecorder.startRecording();
                setRecorder(newRecorder);
                setIsRecording(true);
            } catch (err) { console.error(err); }
        }
    };

    const leaveMeeting = () => {
        localCameraTrack?.setMuted(true);
        localMicrophoneTrack?.setMuted(true);
        navigate("/profile");
    };

    const sendReaction = (emoji) => {
        if (!socket) return;
        const data = { emoji, roomId: id, sender: user.username };
        socket.emit("send-reaction", data);
        const reactionId = generateId();
        setActiveReactions(prev => [...prev, { ...data, id: reactionId }]);
        setTimeout(() => setActiveReactions(prev => prev.filter(r => r.id !== reactionId)), 3000);
    };

    const copyInvite = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try { await navigator.share({ title: 'Join meeting!', url }); } catch(err) { console.error("Share failed:", err); }
        } else {
            navigator.clipboard.writeText(url);
            alert("Copied!");
        }
    };

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'var(--bg)', color: 'white', p: {xs: 1, md: 2}, position: 'relative' }}>
            
            {/* Audio Blocked Overlay */}
            {audioBlocked && (
                <Box sx={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, bgcolor: 'var(--accent)', p: 2, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 2, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Browser blocked audio. Click to hear participants.</Typography>
                    <Button variant="contained" size="small" onClick={resumeAudio} sx={{ bgcolor: 'white', color: 'var(--accent)', fontWeight: 700 }}>Enable Audio</Button>
                </Box>
            )}

            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, px: {xs: 1, md: 2} }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: {xs: 1, md: 2} }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, fontSize: {xs: '1rem', md: '1.25rem'} }}>
                        Meeting <Typography component="span" sx={{ color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>Room {id}</Typography>
                    </Typography>
                    <Button startIcon={<ContentCopyIcon />} onClick={copyInvite} variant="text" size="small" sx={{ color: 'var(--accent)', textTransform: 'none', fontWeight: 600 }}>Invite</Button>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Live" color="success" size="small" sx={{ fontWeight: 700, borderRadius: '8px', display: {xs: 'none', sm: 'flex'} }} />
                    <IconButton 
                        onClick={() => setMobileDrawerOpen(true)}
                        sx={{ display: { lg: 'none' }, color: 'white', bgcolor: 'rgba(255,255,255,0.05)' }}
                    >
                        <ChatIcon />
                    </IconButton>
                </Box>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, overflow: 'hidden' }}>
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {/* Floating Reactions Area */}
                    <Box sx={{ position: 'absolute', bottom: 120, left: '50%', transform: 'translateX(-50%)', zIndex: 100, display: 'flex', flexDirection: 'column-reverse', gap: 1, pointerEvents: 'none' }}>
                        {activeReactions.map(r => (
                            <Box key={r.id} className="emoji-float" sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'rgba(0,0,0,0.6)', px: 2, py: 1, borderRadius: '20px', backdropFilter: 'blur(10px)' }}>
                                <Typography variant="h4">{r.emoji}</Typography>
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>{r.sender}</Typography>
                            </Box>
                        ))}
                    </Box>

                    {/* Main Video View */}
                    <Box sx={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 2, bgcolor: 'rgba(0,0,0,0.2)', borderRadius: {xs: '16px', md: '32px'}, p: {xs: 0.5, md: 1}, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.05)' }}>
                        {/* Local User Card */}
                        <Box className="glass-card" sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', minHeight: '260px', border: audioState && micLevel > 10 ? '2px solid var(--accent)' : '2px solid transparent', transition: '0.2s' }}>
                            <Box sx={{ width: '100%', height: '100%' }}>
                                {isScreenSharing ? (
                                    <LocalVideoTrack track={screenTrack} play style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (localCameraTrack && videoState) ? (
                                    <LocalVideoTrack track={localCameraTrack} play style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <Box className="status-overlay" sx={{ bgcolor: '#0f172a' }}>
                                        <Avatar sx={{ width: 80, height: 80, mb: 2, bgcolor: 'var(--accent)', fontSize: '2rem' }}>{user.username[0]}</Avatar>
                                        <Typography variant="body1" sx={{ opacity: 0.5 }}>Camera Blocked</Typography>
                                    </Box>
                                )}
                            </Box>
                            
                            <Box className="user-name-tag">
                                <Box sx={{ mr: 1, color: audioState ? 'var(--success)' : 'var(--danger)', display: 'flex' }}>
                                    {audioState ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
                                </Box>
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>{user.username} (You)</Typography>
                            </Box>

                            {/* Voice Level Visualizer */}
                            {audioState && (
                                <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', zIndex: 20 }}>
                                    <LinearProgress variant="determinate" value={micLevel} sx={{ height: '100%', bgcolor: 'transparent', '& .MuiLinearProgress-bar': { bgcolor: 'var(--accent)' } }} />
                                </Box>
                            )}
                        </Box>

                        {/* Remote User Cards */}
                        {remoteUsers.map(u => (
                            <Box key={u.uid} className="glass-card" sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', minHeight: '260px' }}>
                                <RemoteUser user={u} playVideo={true} playAudio={true} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                <Box className="user-name-tag">
                                    <Typography variant="caption" sx={{ fontWeight: 700 }}>User {u.uid.toString().substr(0,4)}</Typography>
                                </Box>
                            </Box>
                        ))}
                    </Box>

                    {/* Toolbar */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, pb: 1 }}>
                        {/* Desktop-only Reaction Bar */}
                        <Box className="reaction-bar glass" sx={{ display: {xs: 'none', sm: 'flex'}, px: 2, py: 1, borderRadius: '20px', gap: 1 }}>
                            {['👋', '😂', '🔥', '❤️', '👏'].map(e => <IconButton key={e} size="small" onClick={() => sendReaction(e)} sx={{ '&:hover': { transform: 'scale(1.3)' }, transition: '0.2s' }}>{e}</IconButton>)}
                        </Box>

                        <Controls 
                            audioState={audioState} toggleAudio={toggleAudio}
                            videoState={videoState} toggleVideo={toggleVideo}
                            screenState={isScreenSharing} toggleScreenShare={toggleScreenShare}
                            recordingState={isRecording} toggleRecording={toggleRecording}
                            leaveMeeting={leaveMeeting}
                        />
                    </Box>
                </Box>

                {/* Sidebar */}
                <Box sx={{ width: '360px', display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', bgcolor: 'rgba(15, 23, 42, 0.4)', borderRadius: '32px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} variant="fullWidth" sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)', '& .MuiTab-root': { color: 'rgba(255,255,255,0.5)', textTransform: 'none', fontWeight: 700 } }}>
                        <Tab icon={<ChatIcon />} label="Chat" value="chat" iconPosition="start" />
                        <Tab icon={<PeopleAltIcon />} label={`Members (${participants.length})`} value="participants" iconPosition="start" />
                    </Tabs>
                    <Box sx={{ flex: 1, overflow: 'hidden' }}>
                        {activeTab === 'chat' ? (
                            <Chat socket={socket} roomId={id} userId={user.username} messages={messages} setMessages={setMessages} />
                        ) : (
                            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                {participants.map(p => (
                                    <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: '16px' }}>
                                        <Avatar sx={{ bgcolor: 'var(--accent)' }}>{p.username[0]}</Avatar>
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{p.username}</Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.4 }}>Online</Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>
            {/* Mobile Sidebar/Drawer */}
            <Drawer
                anchor="right"
                open={mobileDrawerOpen}
                onClose={() => setMobileDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: '85%',
                        maxWidth: '360px',
                        bgcolor: '#0f172a',
                        borderLeft: '1px solid rgba(255,255,255,0.1)',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'white' }}>Room Menu</Typography>
                    <IconButton onClick={() => setMobileDrawerOpen(false)} sx={{ color: 'white' }}><CloseIcon /></IconButton>
                </Box>
                <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} variant="fullWidth" sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)', '& .MuiTab-root': { color: 'rgba(255,255,255,0.5)', textTransform: 'none', fontWeight: 700 } }}>
                    <Tab icon={<ChatIcon />} label="Chat" value="chat" iconPosition="start" />
                    <Tab icon={<PeopleAltIcon />} label="Users" value="participants" iconPosition="start" />
                </Tabs>
                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    {activeTab === 'chat' ? (
                        <Chat socket={socket} roomId={id} userId={user.username} messages={messages} setMessages={setMessages} />
                    ) : (
                        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            {participants.map(p => (
                                <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: '16px' }}>
                                    <Avatar sx={{ bgcolor: 'var(--accent)' }}>{p.username[0]}</Avatar>
                                    <Box><Typography sx={{ color: 'white', fontSize: '0.9rem', fontWeight: 600 }}>{p.username}</Typography></Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </Box>
            </Drawer>
        </Box>
    );
}

export default function Room() {
    return <AgoraRTCProvider client={rtcClient}><RoomInner /></AgoraRTCProvider>;
}
