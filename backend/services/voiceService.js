const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Mock STT (Speech-to-Text) service
const transcribeAudio = async (audioFile, language = 'en-IN') => {
  try {
    // In a real implementation, you would use Google Speech-to-Text API
    // For now, we'll return a mock transcription
    
    const mockTranscriptions = {
      'en-IN': [
        'I accept the terms and conditions of this job',
        'I would like to apply for this position',
        'I have experience in this field',
        'I am available for immediate joining',
        'I accept the contract terms'
      ],
      'hi-IN': [
        'मैं इस नौकरी की शर्तों को स्वीकार करता हूं',
        'मैं इस पद के लिए आवेदन करना चाहता हूं',
        'मुझे इस क्षेत्र में अनुभव है',
        'मैं तुरंत जॉइन करने के लिए उपलब्ध हूं',
        'मैं अनुबंध की शर्तों को स्वीकार करता हूं'
      ],
      'ta-IN': [
        'நான் இந்த வேலையின் விதிமுறைகளை ஏற்கிறேன்',
        'நான் இந்த பதவிக்கு விண்ணப்பிக்க விரும்புகிறேன்',
        'இந்த துறையில் எனக்கு அனுபவம் உள்ளது',
        'நான் உடனடியாக சேர தயாராக இருக்கிறேன்',
        'நான் ஒப்பந்த விதிமுறைகளை ஏற்கிறேன்'
      ]
    };

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    const transcriptions = mockTranscriptions[language] || mockTranscriptions['en-IN'];
    const transcription = transcriptions[Math.floor(Math.random() * transcriptions.length)];

    return {
      success: true,
      transcription,
      confidence: 0.85 + Math.random() * 0.1,
      language,
      duration: Math.floor(Math.random() * 30) + 5 // 5-35 seconds
    };
  } catch (error) {
    console.error('STT Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Mock TTS (Text-to-Speech) service
const synthesizeSpeech = async (text, language = 'en-IN', voice = 'en-IN-Standard-A') => {
  try {
    // In a real implementation, you would use Google Text-to-Speech API
    // For now, we'll return a mock audio URL
    
    const mockAudioUrls = {
      'en-IN': 'https://example.com/audio/contract-en.mp3',
      'hi-IN': 'https://example.com/audio/contract-hi.mp3',
      'ta-IN': 'https://example.com/audio/contract-ta.mp3'
    };

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    return {
      success: true,
      audioUrl: mockAudioUrls[language] || mockAudioUrls['en-IN'],
      duration: Math.floor(text.length * 0.1) + 2, // Rough estimate
      language,
      voice
    };
  } catch (error) {
    console.error('TTS Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Process voice consent for contracts
const processVoiceConsent = async (audioFile, contractId) => {
  try {
    // Transcribe the audio
    const transcriptionResult = await transcribeAudio(audioFile);
    
    if (!transcriptionResult.success) {
      return {
        success: false,
        error: 'Failed to transcribe audio'
      };
    }

    // Check if the transcription contains consent keywords
    const consentKeywords = [
      'accept', 'agree', 'consent', 'yes', 'okay', 'fine',
      'स्वीकार', 'हाँ', 'ठीक', 'मंजूर',
      'ஏற்கிறேன்', 'ஆம்', 'சரி', 'ஒப்புக்கொள்கிறேன்'
    ];

    const transcription = transcriptionResult.transcription.toLowerCase();
    const hasConsent = consentKeywords.some(keyword => 
      transcription.includes(keyword.toLowerCase())
    );

    return {
      success: true,
      hasConsent,
      transcription: transcriptionResult.transcription,
      confidence: transcriptionResult.confidence,
      language: transcriptionResult.language,
      contractId
    };
  } catch (error) {
    console.error('Voice consent processing error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Process voice application
const processVoiceApplication = async (audioFile, jobId, userId) => {
  try {
    // Transcribe the audio
    const transcriptionResult = await transcribeAudio(audioFile);
    
    if (!transcriptionResult.success) {
      return {
        success: false,
        error: 'Failed to transcribe audio'
      };
    }

    // Extract key information from transcription
    const transcription = transcriptionResult.transcription.toLowerCase();
    
    // Mock extraction of application details
    const applicationDetails = {
      experience: transcription.includes('experience') || transcription.includes('अनुभव') || transcription.includes('அனுபவம்'),
      availability: transcription.includes('available') || transcription.includes('उपलब्ध') || transcription.includes('கிடைக்கும்'),
      salary: transcription.includes('salary') || transcription.includes('वेतन') || transcription.includes('ஊதியம்'),
      skills: extractSkills(transcription),
      motivation: transcription.includes('interested') || transcription.includes('रुचि') || transcription.includes('ஆர்வம்')
    };

    return {
      success: true,
      transcription: transcriptionResult.transcription,
      confidence: transcriptionResult.confidence,
      language: transcriptionResult.language,
      applicationDetails,
      jobId,
      userId
    };
  } catch (error) {
    console.error('Voice application processing error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Extract skills from transcription
const extractSkills = (transcription) => {
  const skillKeywords = {
    'cooking': ['cooking', 'chef', 'kitchen', 'food', 'cook'],
    'cleaning': ['cleaning', 'housekeeping', 'maid', 'clean'],
    'driving': ['driving', 'driver', 'vehicle', 'car'],
    'construction': ['construction', 'building', 'labour', 'worker'],
    'gardening': ['gardening', 'garden', 'plants', 'farming'],
    'electrician': ['electrician', 'electrical', 'wiring', 'repair'],
    'plumber': ['plumber', 'plumbing', 'pipe', 'water'],
    'painting': ['painting', 'painter', 'color', 'wall']
  };

  const foundSkills = [];
  
  for (const [skill, keywords] of Object.entries(skillKeywords)) {
    if (keywords.some(keyword => transcription.includes(keyword))) {
      foundSkills.push(skill);
    }
  }

  return foundSkills;
};

// Generate contract audio
const generateContractAudio = async (contractText, language = 'en-IN') => {
  try {
    // In a real implementation, you would use TTS to generate audio
    // For now, we'll return a mock audio URL
    
    const mockContractAudio = {
      'en-IN': 'https://example.com/audio/contract-terms-en.mp3',
      'hi-IN': 'https://example.com/audio/contract-terms-hi.mp3',
      'ta-IN': 'https://example.com/audio/contract-terms-ta.mp3'
    };

    return {
      success: true,
      audioUrl: mockContractAudio[language] || mockContractAudio['en-IN'],
      duration: Math.floor(contractText.length * 0.08) + 5, // Rough estimate
      language
    };
  } catch (error) {
    console.error('Contract audio generation error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Validate audio file
const validateAudioFile = (file) => {
  const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid audio file type. Only MP3, WAV, and OGG files are allowed.'
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Audio file too large. Maximum size is 10MB.'
    };
  }

  return {
    valid: true
  };
};

module.exports = {
  transcribeAudio,
  synthesizeSpeech,
  processVoiceConsent,
  processVoiceApplication,
  generateContractAudio,
  validateAudioFile
}; 