const empathyLexicon = { 
    "understand": 2, "feel": 1, "struggle": 3,"difficult": 2,"hard": 1,"challenging": 2,"empathise": 4,"compassion": 4,
    "pain": 3,"suffer": 3,"frustration": 2,"care": 2,"support": 2,"overwhelmed": 3,"exhausted": 2,"grateful": 2,"appreciate": 2,
    "compassionate": 4,"patience": 3,"resilience": 3,"confused": 2,"disoriented": 3,"worried": 3,"helpless": 3,"isolated": 2,
    "connected": 3,"relieved": 2,"empowered": 3,"validated": 4,"enlightened": 3,"insightful": 3,"reflective": 3,"humbling": 3,
    "perspective": 4,"emotional": 3,"cognitive": 3,"burnout": 2,"stress": 2,"selfcare": 3,"adaptability": 3,"communication": 3,
    "listening": 3,"nonverbal": 3, "assistance": 3, "caregiving": 3, "nurturing": 4, "trust": 4, "bond": 4, "gratitude": 4,
    "perspective": 4,"awareness": 3,"growth": 3,"professional": 3,"development": 4,"learning": 3,"reflective": 3,"education": 3,
    "simulation": 3, "communication": 3, "family": 2,
}; 

//calculate empathy score from the feedback 
function empathyScore(feedbackText){
    if (!feedbackText) return 0;

    const words = feedbackText.toLowerCase().split(/\W+/);
    let score = 0;

    words.forEach(w => {
        if (empathyLexicon[w]) {
        score += empathyLexicon[w];
        }
    });

  // Normalise (1–5 stars)
  return Math.min(5, Math.ceil(score / 4));
}

// Cumulative total empathy points
function getCumulativeEmpathyPoints(user) {
  return user.feedback.reduce((sum, fb) => sum + fb.empathyScore, 0);
}

//Level system based on points 
function getEmpathyLevel(points){
    if(points <= 10) return "Beginner Empath";
    if(points <= 25) return "Growing Empath";
    if(points <= 50) return "Compassionate Empath";
    return "Master Empath";
}

module.exports = {empathyScore, getCumulativeEmpathyPoints, getEmpathyLevel};