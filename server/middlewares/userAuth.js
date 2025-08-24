import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
  const { authToken } = req.cookies;

  if (!authToken) {
    return res.json({
      success: false,
      message: "Unauthorized",
    });
  }

  try {
    const tokenDecode = jwt.verify(authToken, process.env.JWT_SECRET);

    if (tokenDecode.id) {
      req.userId = tokenDecode.id;
    } else {
      return res.json({
        success: false,
        message: "Unauthorized",
      });
    }

    next();
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

export default userAuth;
