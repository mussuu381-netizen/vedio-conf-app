import React from 'react';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import CallEndIcon from '@mui/icons-material/CallEnd';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import StopIcon from '@mui/icons-material/Stop';
import { Tooltip, IconButton, Box } from '@mui/material';

export default function Controls({ 
    audioState, toggleAudio, 
    videoState, toggleVideo, 
    screenState, toggleScreenShare,
    recordingState, toggleRecording,
    leaveMeeting 
}) {
    const btnStyle = (active) => ({
        width: '52px',
        height: '52px',
        borderRadius: '14px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        backgroundColor: active ? 'rgba(255, 255, 255, 0.08)' : 'var(--danger)',
        color: 'white',
        '&:hover': {
            backgroundColor: active ? 'rgba(255, 255, 255, 0.15)' : '#dc2626',
            transform: 'translateY(-2px)',
        },
        boxShadow: active ? 'none' : '0 4px 12px rgba(239, 68, 68, 0.3)',
    });

    const actionBtnStyle = (active, activeColor) => ({
        width: '52px',
        height: '52px',
        borderRadius: '14px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        backgroundColor: active ? activeColor : 'rgba(255, 255, 255, 0.08)',
        color: 'white',
        '&:hover': {
            backgroundColor: active ? activeColor : 'rgba(255, 255, 255, 0.15)',
            transform: 'translateY(-2px)',
        },
    });

    return (
        <Box 
            className="glass animate-fade-in"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 24px',
                borderRadius: '24px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            }}
        >
            <Tooltip title={audioState ? "Mute Mic" : "Unmute Mic"} arrow>
                <IconButton onClick={toggleAudio} sx={btnStyle(audioState)}>
                    {audioState ? <MicIcon /> : <MicOffIcon />}
                </IconButton>
            </Tooltip>

            <Tooltip title={videoState ? "Stop Video" : "Start Video"} arrow>
                <IconButton onClick={toggleVideo} sx={btnStyle(videoState)}>
                    {videoState ? <VideocamIcon /> : <VideocamOffIcon />}
                </IconButton>
            </Tooltip>

            <Box sx={{ width: '1px', height: '32px', bgcolor: 'rgba(255,255,255,0.1)', mx: 1 }} />

            <Tooltip title={screenState ? "Stop Sharing" : "Share Screen"} arrow>
                <IconButton onClick={toggleScreenShare} sx={actionBtnStyle(screenState, 'var(--accent)')}>
                    {screenState ? <StopScreenShareIcon /> : <ScreenShareIcon />}
                </IconButton>
            </Tooltip>

            <Tooltip title={recordingState ? "Stop Recording" : "Record Meeting"} arrow>
                <IconButton onClick={toggleRecording} sx={actionBtnStyle(recordingState, 'var(--danger)')}>
                    {recordingState ? <StopIcon /> : <FiberManualRecordIcon />}
                </IconButton>
            </Tooltip>

            <Box sx={{ width: '1px', height: '32px', bgcolor: 'rgba(255,255,255,0.1)', mx: 1 }} />

            <Tooltip title="Leave Meeting" arrow>
                <IconButton 
                    onClick={leaveMeeting}
                    sx={{
                        backgroundColor: 'var(--danger)',
                        color: 'white',
                        padding: '10px 24px',
                        borderRadius: '14px',
                        '&:hover': { 
                            backgroundColor: '#dc2626',
                            transform: 'translateY(-2px)',
                        },
                        display: 'flex',
                        gap: '8px',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        width: 'auto'
                    }}
                >
                    <CallEndIcon />
                    <span>Leave</span>
                </IconButton>
            </Tooltip>
        </Box>
    );
}
