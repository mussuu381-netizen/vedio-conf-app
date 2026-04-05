import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, TextField, IconButton, Paper, Tooltip, Chip } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PanToolIcon from '@mui/icons-material/PanTool';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

export default function Chat({ socket, roomId, userId, messages, setMessages }) {
    const [messageInput, setMessageInput] = useState("");
    const [handRaised, setHandRaised] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (!messageInput.trim() || !socket) return;
        const data = {
            id: Date.now() + Math.random(),
            roomId,
            sender: userId,
            text: messageInput.trim(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        socket.emit("send-message", data);
        setMessages(prev => [...prev, { ...data, sender: "You" }]);
        setMessageInput("");
    };

    const sendDoubt = () => {
        if (!messageInput.trim() || !socket) return;
        const data = {
            id: Date.now() + Math.random(),
            roomId,
            sender: userId,
            text: messageInput.trim(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isDoubt: true
        };
        socket.emit("send-message", data);
        setMessages(prev => [...prev, { ...data, sender: "You" }]);
        setMessageInput("");
    };

    const raiseHand = () => {
        if (!socket) return;
        const newState = !handRaised;
        setHandRaised(newState);
        const data = {
            id: Date.now() + Math.random(),
            roomId,
            sender: userId,
            text: newState ? `✋ ${userId} raised their hand` : `✋ ${userId} lowered their hand`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSystem: true,
            isHand: true
        };
        socket.emit("send-message", data);
        setMessages(prev => [...prev, data]);
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'transparent' }}>
            {/* Messages Area */}
            <Box
                ref={scrollRef}
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    p: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                    '&::-webkit-scrollbar': { width: '4px' },
                    '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: '10px' }
                }}
            >
                {messages.map((m) => {
                    // System notification (join/leave/hand)
                    if (m.isSystem) {
                        return (
                            <Box key={m.id} sx={{
                                textAlign: 'center', py: 0.5, px: 2,
                                bgcolor: m.isHand ? 'rgba(234, 179, 8, 0.1)' : 'transparent',
                                borderRadius: '20px',
                                border: m.isHand ? '1px solid rgba(234,179,8,0.3)' : 'none'
                            }}>
                                <Typography variant="caption" sx={{
                                    fontStyle: 'italic',
                                    color: m.isHand ? '#eab308' : 'rgba(255,255,255,0.4)'
                                }}>
                                    {m.text}
                                </Typography>
                            </Box>
                        );
                    }

                    const isMe = m.sender === "You" || m.sender === userId;

                    // Doubt/Question message — special highlight
                    if (m.isDoubt) {
                        return (
                            <Box key={m.id} sx={{
                                width: '100%',
                                bgcolor: 'rgba(234, 179, 8, 0.08)',
                                border: '1px solid rgba(234, 179, 8, 0.3)',
                                borderRadius: '16px',
                                p: 2,
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <HelpOutlineIcon sx={{ color: '#eab308', fontSize: '1rem' }} />
                                    <Typography variant="caption" sx={{ color: '#eab308', fontWeight: 700 }}>
                                        {isMe ? 'You' : m.sender} • Doubt / Question
                                    </Typography>
                                    <Typography variant="caption" sx={{ opacity: 0.4, ml: 'auto' }}>{m.time}</Typography>
                                </Box>
                                <Typography variant="body2" sx={{ color: 'white', wordBreak: 'break-word' }}>
                                    {m.text}
                                </Typography>
                            </Box>
                        );
                    }

                    // Regular message
                    return (
                        <Box key={m.id} sx={{
                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '85%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isMe ? 'flex-end' : 'flex-start'
                        }}>
                            <Typography variant="caption" sx={{ opacity: 0.5, mb: 0.5, px: 1 }}>
                                {isMe ? "You" : m.sender}
                            </Typography>
                            <Paper elevation={0} sx={{
                                p: 1.5,
                                borderRadius: isMe ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                                bgcolor: isMe ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                                color: 'white',
                                border: isMe ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                boxShadow: isMe ? '0 4px 12px rgba(139, 92, 246, 0.2)' : 'none'
                            }}>
                                <Typography variant="body2" sx={{ wordBreak: 'break-word', fontWeight: 500 }}>
                                    {m.text}
                                </Typography>
                            </Paper>
                            <Typography variant="caption" sx={{ opacity: 0.3, mt: 0.5, fontSize: '0.65rem' }}>
                                {m.time}
                            </Typography>
                        </Box>
                    );
                })}

                {messages.length === 0 && (
                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.3, flexDirection: 'column', gap: 1 }}>
                        <Typography variant="body2">No messages yet</Typography>
                        <Typography variant="caption">Be the first to say something!</Typography>
                    </Box>
                )}
            </Box>

            {/* Quick Action Buttons */}
            <Box sx={{ px: 2, pb: 1, display: 'flex', gap: 1 }}>
                <Tooltip title={handRaised ? "Lower Hand" : "Raise Hand"} arrow>
                    <Chip
                        icon={<PanToolIcon sx={{ fontSize: '0.9rem !important' }} />}
                        label={handRaised ? "Hand Raised" : "Raise Hand"}
                        onClick={raiseHand}
                        size="small"
                        sx={{
                            bgcolor: handRaised ? 'rgba(234,179,8,0.2)' : 'rgba(255,255,255,0.05)',
                            color: handRaised ? '#eab308' : 'rgba(255,255,255,0.6)',
                            border: handRaised ? '1px solid rgba(234,179,8,0.5)' : '1px solid rgba(255,255,255,0.1)',
                            cursor: 'pointer',
                            fontWeight: 600,
                            '&:hover': { bgcolor: 'rgba(234,179,8,0.15)' }
                        }}
                    />
                </Tooltip>
                <Tooltip title="Send as a highlighted Doubt/Question" arrow>
                    <Chip
                        icon={<HelpOutlineIcon sx={{ fontSize: '0.9rem !important' }} />}
                        label="Ask a Doubt"
                        onClick={sendDoubt}
                        size="small"
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.05)',
                            color: 'rgba(255,255,255,0.6)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            cursor: 'pointer',
                            fontWeight: 600,
                            '&:hover': { bgcolor: 'rgba(234,179,8,0.1)', color: '#eab308' }
                        }}
                    />
                </Tooltip>
            </Box>

            {/* Input Area */}
            <Box
                component="form"
                onSubmit={sendMessage}
                sx={{
                    p: 2,
                    pt: 0.5,
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    bgcolor: 'rgba(0,0,0,0.1)'
                }}
            >
                <Box sx={{ display: 'flex', gap: 1, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '12px', p: 0.5, border: '1px solid rgba(255,255,255,0.1)' }}>
                    <TextField
                        fullWidth
                        placeholder="Type a message or doubt..."
                        variant="standard"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        InputProps={{
                            disableUnderline: true,
                            sx: { color: 'white', px: 2, py: 1, fontSize: '0.9rem' }
                        }}
                    />
                    <IconButton
                        type="submit"
                        disabled={!messageInput.trim()}
                        sx={{
                            bgcolor: 'var(--accent)',
                            color: 'white',
                            borderRadius: '10px',
                            '&:hover': { bgcolor: '#7c3aed' },
                            '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.2)' }
                        }}
                    >
                        <SendIcon sx={{ fontSize: '1.2rem' }} />
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
}
