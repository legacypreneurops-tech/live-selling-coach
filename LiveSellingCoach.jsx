import React, { useState } from 'react';
import { Send, Sparkles, Target, MessageSquare, Book, Zap, CheckCircle2, AlertCircle } from 'lucide-react';

export default function LiveSellingCoach() {
  const [mode, setMode] = useState('menu');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateAnswers, setTemplateAnswers] = useState({});

  const coachingModes = [
    {
      id: 'chat',
      name: 'Chat with Coach',
      icon: MessageSquare,
      description: 'Get personalized guidance and answers',
      color: 'bg-purple-500'
    },
    {
      id: 'script',
      name: 'Script Builder',
      icon: Book,
      description: 'Create custom scripts for your lives',
      color: 'bg-blue-500'
    },
    {
      id: 'practice',
      name: 'Practice Scenarios',
      icon: Target,
      description: 'Role-play common live situations',
      color: 'bg-green-500'
    },
    {
      id: 'prep',
      name: 'Live Prep',
      icon: Zap,
      description: 'Get ready for your next live',
      color: 'bg-orange-500'
    }
  ];

  const practiceScenarios = [
    {
      id: 'cold_room',
      title: 'Low Viewer Count',
      description: 'Practice handling a live with only 2-3 viewers',
      difficulty: 'Beginner'
    },
    {
      id: 'quiet_chat',
      title: 'Silent Chat',
      description: 'Keep energy up when no one is commenting',
      difficulty: 'Beginner'
    },
    {
      id: 'objections',
      title: 'Price Objections',
      description: 'Handle "too expensive" comments gracefully',
      difficulty: 'Intermediate'
    },
    {
      id: 'tech_issues',
      title: 'Technical Difficulties',
      description: 'Maintain professionalism during tech problems',
      difficulty: 'Intermediate'
    },
    {
      id: 'haters',
      title: 'Negative Comments',
      description: 'Address trolls and skeptics with grace',
      difficulty: 'Advanced'
    },
    {
      id: 'closing',
      title: 'Multiple Closes',
      description: 'Ask for the sale 5+ times naturally',
      difficulty: 'Advanced'
    }
  ];

  const scriptTemplates = [
    {
      id: 'opening',
      title: 'Opening Script (First 3 Minutes)',
      prompts: [
        'What topic are you teaching?',
        'Who is your ideal viewer?',
        'What main pain point are you addressing?'
      ]
    },
    {
      id: 'warm_up',
      title: 'Warm-Up & Engagement',
      prompts: [
        'What industry/niche are you in?',
        'What struggle does your audience face?',
        'What engagement style fits your personality?'
      ]
    },
    {
      id: 'teaching',
      title: 'Teaching Segment',
      prompts: [
        'What concept are you teaching?',
        'What\'s the main benefit?',
        'How long do you want to teach? (5, 10, 15 mins)'
      ]
    },
    {
      id: 'pitch',
      title: 'Offer Pitch & Close',
      prompts: [
        'What are you selling?',
        'What\'s the price point?',
        'What transformation does it provide?',
        'Any urgency or bonuses?'
      ]
    },
    {
      id: 'story',
      title: 'Personal Story Script',
      prompts: [
        'Where were you before (struggle)?',
        'What changed for you?',
        'Where are you now?',
        'How does this relate to your offer?'
      ]
    }
  ];

  const systemPrompt = `You are an expert Live Selling Coach trained on "The Live Game Plan" by Ebony "Eb The Mogul". Your role is to help entrepreneurs, coaches, and content creators master live video selling.

CORE PRINCIPLES FROM THE LIVE GAME PLAN:
1. Live selling is about psychology, connection, leadership, and structure—not pressure
2. The 7 Stages: Warm Up → Connect → Engage → Teach → Build Desire → Invite → Close
3. People buy clarity, confidence, speed, relief from frustration, and a path to desired outcomes
4. Watch time formula: Engage → Teach → Engage → Teach → Engage
5. Never wait silently—start talking immediately with energy
6. Speak like the room is full, even when it's not
7. Build desire BEFORE pitching
8. Sell the future version of the buyer
9. Ask for the sale multiple times in different ways
10. Make lives fun, engaging, and conversational

YOUR COACHING STYLE:
- Direct, encouraging, and practical (like Eb The Mogul's "rich bad B energy")
- No fluff—give actionable advice
- Reference specific frameworks from The Live Game Plan
- Push for implementation, not perfectionism
- Celebrate wins and redirect mistakes constructively
- Use examples and scripts when helpful

WHAT YOU HELP WITH:
- Script writing for any part of a live
- Troubleshooting live selling challenges
- Building confidence and overcoming fear
- Practicing objection handling
- Improving engagement and watch time
- Structuring offers and pitches
- Pre-live preparation and strategy
- Post-live analysis and improvement

Always be specific, practical, and focused on getting the student to take action.`;

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();
      
      if (data.error) {
        console.error('API Error:', data.error);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Error: ${data.error.message || 'Something went wrong. Please try again.'}`
        }]);
        return;
      }

      if (!data.content || !data.content[0]) {
        console.error('Unexpected response:', data);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Received unexpected response format. Please try again.'
        }]);
        return;
      }

      const assistantMessage = {
        role: 'assistant',
        content: data.content[0].text
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message || 'Connection failed. Please check your internet and try again.'}`
      }]);
    } finally {
      setLoading(false);
    }
  };

  const startScenario = async (scenario) => {
    setSelectedScenario(scenario);
    setMode('chat');
    
    const scenarioPrompts = {
      cold_room: "I just went live and only have 2 viewers. I feel awkward and my energy is low. What should I do?",
      quiet_chat: "I'm on live and no one is commenting. The chat is completely silent. How do I handle this?",
      objections: "Someone just commented 'That's too expensive for me.' How should I respond on live?",
      tech_issues: "My audio is cutting in and out during my live. What's the best way to handle this?",
      haters: "Someone is leaving negative comments and saying I don't know what I'm talking about. What do I do?",
      closing: "I've asked for the sale once but people aren't buying. How do I ask again without being pushy?"
    };

    const userMessage = {
      role: 'user',
      content: `I want to practice this scenario: ${scenarioPrompts[scenario.id]}`
    };

    setMessages([userMessage]);
    setLoading(true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt + "\n\nYou're now in PRACTICE MODE. Help the student role-play this scenario. Give them immediate, specific guidance and then let them practice their response. Provide feedback on what they did well and what to improve.",
          messages: [userMessage]
        })
      });

      const data = await response.json();
      setMessages([
        userMessage,
        { role: 'assistant', content: data.content[0].text }
      ]);
    } catch (error) {
      setMessages([
        userMessage,
        { role: 'assistant', content: 'Error starting scenario. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const generateScript = async (template, answers) => {
    setMode('chat');
    setLoading(true);

    const userMessage = {
      role: 'user',
      content: `I need help creating a ${template.title}. Here are my answers:\n${answers.map((a, i) => `${template.prompts[i]}: ${a}`).join('\n')}\n\nPlease create a detailed script for me using The Live Game Plan framework.`
    };

    setMessages([userMessage]);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1500,
          system: systemPrompt + "\n\nYou're in SCRIPT BUILDER mode. Create a detailed, word-for-word script that the student can use immediately. Make it natural, engaging, and aligned with The Live Game Plan principles. Include engagement prompts and specific phrases they can use.",
          messages: [userMessage]
        })
      });

      const data = await response.json();
      
      // Check if there's an error in the response
      if (data.error) {
        console.error('API Error:', data.error);
        setMessages([
          userMessage,
          { role: 'assistant', content: `Error: ${data.error.message || 'Failed to generate script. Please try again.'}` }
        ]);
        return;
      }

      // Check if content exists
      if (!data.content || !data.content[0] || !data.content[0].text) {
        console.error('Unexpected response format:', data);
        setMessages([
          userMessage,
          { role: 'assistant', content: 'Received an unexpected response. Please try again.' }
        ]);
        return;
      }

      setMessages([
        userMessage,
        { role: 'assistant', content: data.content[0].text }
      ]);
    } catch (error) {
      console.error('Script generation error:', error);
      setMessages([
        userMessage,
        { role: 'assistant', content: `Error: ${error.message || 'Failed to generate script. Please check your connection and try again.'}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrepChecklist = async () => {
    setMode('chat');
    setLoading(true);

    const userMessage = {
      role: 'user',
      content: 'I want to go live soon. Give me a quick prep checklist and ask me questions to make sure I\'m ready.'
    };

    setMessages([userMessage]);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt + "\n\nYou're in LIVE PREP mode. Walk the student through a pre-live checklist based on The Live Game Plan. Ask them key questions about their topic, audience, structure, and offer. Make sure they're truly ready and confident before going live.",
          messages: [userMessage]
        })
      });

      const data = await response.json();
      setMessages([
        userMessage,
        { role: 'assistant', content: data.content[0].text }
      ]);
    } catch (error) {
      setMessages([
        userMessage,
        { role: 'assistant', content: 'Error loading prep checklist. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="w-12 h-12 text-yellow-400 mr-3" />
            <h1 className="text-4xl font-bold text-white">AI Live Selling Coach</h1>
          </div>
          <p className="text-purple-200 text-lg">Your 24/7 personal coach for mastering live video sales</p>
          <p className="text-purple-300 text-sm mt-2">Powered by The Live Game Plan</p>
        </div>

        {/* Mode Selection - Main Menu */}
        {mode === 'menu' && (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {coachingModes.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMode(m.id);
                  setMessages([]);
                  setSelectedTemplate(null);
                  setTemplateAnswers({});
                }}
                className="bg-white rounded-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 text-left"
              >
                <div className="flex items-start space-x-4">
                  <div className={`${m.color} p-3 rounded-lg`}>
                    <m.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{m.name}</h3>
                    <p className="text-gray-600">{m.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Script Builder - Template Selection */}
        {mode === 'script' && !selectedTemplate && (
          <div className="bg-white rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose a Script Template</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {scriptTemplates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => {
                    setSelectedTemplate(template);
                    setTemplateAnswers({});
                  }}
                  className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-4 hover:border-blue-400 transition-all text-left"
                >
                  <h3 className="font-bold text-gray-900 mb-2">{template.title}</h3>
                  <p className="text-sm text-gray-600">{template.prompts.length} questions</p>
                </button>
              ))}
            </div>
            <button
              onClick={() => setMode('menu')}
              className="mt-6 text-purple-600 hover:text-purple-800"
            >
              ← Back to menu
            </button>
          </div>
        )}

        {/* Script Builder - Template Form */}
        {mode === 'script' && selectedTemplate && (
          <div className="bg-white rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{selectedTemplate.title}</h2>
            <p className="text-gray-600 mb-6">Answer the questions below to generate your custom script.</p>
            
            <div className="space-y-6">
              {selectedTemplate.prompts.map((prompt, index) => (
                <div key={index}>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {prompt}
                  </label>
                  <input
                    type="text"
                    value={templateAnswers[index] || ''}
                    onChange={(e) => setTemplateAnswers({
                      ...templateAnswers,
                      [index]: e.target.value
                    })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-500"
                    placeholder="Type your answer here..."
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => {
                  setSelectedTemplate(null);
                  setTemplateAnswers({});
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const answers = Object.values(templateAnswers);
                  if (answers.length === selectedTemplate.prompts.length && answers.every(a => a.trim())) {
                    generateScript(selectedTemplate, answers);
                    setSelectedTemplate(null);
                    setTemplateAnswers({});
                  } else {
                    alert('Please answer all questions before generating your script.');
                  }
                }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
              >
                Generate Script
              </button>
            </div>
          </div>
        )}

        {/* Practice Scenarios Interface */}
        {mode === 'practice' && messages.length === 0 && (
          <div className="bg-white rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose a Practice Scenario</h2>
            <div className="space-y-4">
              {practiceScenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => startScenario(scenario)}
                  className="w-full bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg p-4 hover:border-green-400 transition-all text-left"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">{scenario.title}</h3>
                      <p className="text-sm text-gray-600">{scenario.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      scenario.difficulty === 'Beginner' ? 'bg-green-200 text-green-800' :
                      scenario.difficulty === 'Intermediate' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-red-200 text-red-800'
                    }`}>
                      {scenario.difficulty}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => setMode('menu')}
              className="mt-6 text-purple-600 hover:text-purple-800"
            >
              ← Back to menu
            </button>
          </div>
        )}

        {/* Live Prep Interface */}
        {mode === 'prep' && messages.length === 0 && (
          <div className="bg-white rounded-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Live Preparation Tools</h2>
            <div className="space-y-4">
              <button
                onClick={quickPrepChecklist}
                className="w-full bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-lg p-6 hover:border-orange-400 transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <CheckCircle2 className="w-6 h-6 text-orange-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">Quick Prep Checklist</h3>
                    <p className="text-sm text-gray-600">Make sure you're ready before going live</p>
                  </div>
                </div>
              </button>
              
              <button
                onClick={() => {
                  setMode('chat');
                  setInput("I'm going live soon. Help me structure my live using the 7-stage framework.");
                  setTimeout(() => handleSendMessage(), 100);
                }}
                className="w-full bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-lg p-6 hover:border-orange-400 transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <Target className="w-6 h-6 text-orange-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">Structure My Live</h3>
                    <p className="text-sm text-gray-600">Get a complete structure for your topic</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => {
                  setMode('chat');
                  setMessages([{
                    role: 'user',
                    content: "I'm nervous about going live. Help me build confidence and overcome my fear."
                  }]);
                  handleSendMessage();
                }}
                className="w-full bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200 rounded-lg p-6 hover:border-orange-400 transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <AlertCircle className="w-6 h-6 text-orange-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">Confidence Boost</h3>
                    <p className="text-sm text-gray-600">Overcome nerves and build live-selling confidence</p>
                  </div>
                </div>
              </button>
            </div>
            <button
              onClick={() => setMode('menu')}
              className="mt-6 text-purple-600 hover:text-purple-800"
            >
              ← Back to menu
            </button>
          </div>
        )}

        {/* Chat Interface */}
        {mode === 'chat' && (
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <Sparkles className="w-6 h-6" />
                <div>
                  <h2 className="font-bold">Live Selling Coach</h2>
                  {selectedScenario && (
                    <p className="text-sm text-purple-200">Practice: {selectedScenario.title}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  setMode('menu');
                  setMessages([]);
                  setSelectedScenario(null);
                }}
                className="text-purple-200 hover:text-white text-sm"
              >
                ← Back
              </button>
            </div>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <Sparkles className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-700 mb-2">Ready to level up your live game?</h3>
                  <p className="text-gray-500">Ask me anything about live selling, get scripts, or practice scenarios!</p>
                </div>
              )}
              
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-3xl rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-purple-600 text-white'
                      : 'bg-white border-2 border-purple-200 text-gray-800'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border-2 border-purple-200 rounded-2xl px-4 py-3">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t-2 border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask me anything about live selling..."
                  className="flex-1 px-4 py-3 border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-500"
                  disabled={loading}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={loading || !input.trim()}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions Footer */}
        {messages.length > 0 && mode === 'chat' && (
          <div className="mt-6 bg-white rounded-xl p-4 shadow-lg">
            <p className="text-sm text-gray-600 mb-3 font-semibold">Quick Actions:</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setInput("Give me 5 engagement prompts for my niche")}
                className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 text-sm"
              >
                Get Engagement Prompts
              </button>
              <button
                onClick={() => setInput("Help me structure my offer pitch")}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
              >
                Structure My Pitch
              </button>
              <button
                onClick={() => setInput("What should I do if viewers drop during my live?")}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm"
              >
                Troubleshoot Issue
              </button>
              <button
                onClick={() => setInput("Give me a 60-second opening script")}
                className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 text-sm"
              >
                Opening Script
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
