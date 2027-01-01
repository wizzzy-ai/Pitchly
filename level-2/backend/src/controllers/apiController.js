export const getRoot = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Pitchly API',
    version: '1.0.0',
  });
};

export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    message: 'Pitchly server is running',
    timestamp: new Date().toISOString(),
  });
};
