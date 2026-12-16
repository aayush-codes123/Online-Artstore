const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getSupabase, mapUser } = require("../config/supabase");

exports.signup = async (req, res) => {
  const {
    fullName,
    username,
    password,
    email,
    phoneNumber,
    address,
    artStyle,
    age,
    role,
  } = req.body;

  try {
    if (role === "buyer") {
      const ageValue = parseInt(age, 10);
      if (isNaN(ageValue) || ageValue < 18 || ageValue > 50) {
        return res
          .status(400)
          .json({ message: "Age must be between 18 and 50 to sign up" });
      }
    }

    const phoneRegex = /^98\d{8}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({
        message: "Phone number should start from 98 and should be 10 digit only",
      });
    }

    const usernameRegex = /^[a-zA-Z]+$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).json({
        message:
          "Username should be text only and should be unique for each user and no spaces or numners",
      });
    }

    const supabase = getSupabase();

    const { data: existingUsername } = await supabase
      .from("users")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (existingUsername) {
      return res.status(400).json({
        message:
          "Username should be text only and should be unique for each user and no spaces or numners",
      });
    }

    const { data: existingEmail } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { error: insertError } = await supabase.from("users").insert({
      full_name: fullName,
      username,
      email,
      password: hashedPassword,
      phone_number: phoneNumber,
      address,
      role: role || "buyer",
      art_style: role === "seller" ? artStyle : null,
      age: role === "buyer" ? parseInt(age, 10) : null,
    });

    if (insertError) {
      throw insertError;
    }

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const supabase = getSupabase();
    const { data: user, error } = await supabase
      .from("users")
      .select("id, full_name, username, password, role")
      .eq("username", username)
      .maybeSingle();

    if (error || !user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("users")
      .select(
        "id, full_name, username, email, phone_number, address, art_style, age, role, created_at"
      )
      .eq("id", req.user.id)
      .maybeSingle();

    if (error || !data) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(mapUser(data));
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
