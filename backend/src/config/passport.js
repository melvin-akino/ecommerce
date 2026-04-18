const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const { User } = require('../models');

// JWT Strategy
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
}, async (payload, done) => {
  try {
    const user = await User.findByPk(payload.id);
    if (!user || !user.is_active) return done(null, false);
    return done(null, user);
  } catch (e) { return done(e, false); }
}));

// Google OAuth
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ where: { google_id: profile.id } });
    if (!user) {
      user = await User.findOne({ where: { email: profile.emails[0].value } });
      if (user) {
        await user.update({ google_id: profile.id });
      } else {
        user = await User.create({
          first_name: profile.name.givenName,
          last_name: profile.name.familyName,
          email: profile.emails[0].value,
          google_id: profile.id,
          avatar: profile.photos[0]?.value,
          is_verified: true,
        });
      }
    }
    return done(null, user);
  } catch (e) { return done(e, null); }
}));

// Facebook OAuth
passport.use(new FacebookStrategy({
  clientID: process.env.FACEBOOK_APP_ID,
  clientSecret: process.env.FACEBOOK_APP_SECRET,
  callbackURL: process.env.FACEBOOK_CALLBACK_URL,
  profileFields: ['id', 'emails', 'name', 'picture'],
}, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ where: { facebook_id: profile.id } });
    if (!user && profile.emails?.[0]?.value) {
      user = await User.findOne({ where: { email: profile.emails[0].value } });
    }
    if (!user) {
      user = await User.create({
        first_name: profile.name.givenName,
        last_name: profile.name.familyName,
        email: profile.emails?.[0]?.value || `fb_${profile.id}@placeholder.com`,
        facebook_id: profile.id,
        avatar: profile.photos?.[0]?.value,
        is_verified: true,
      });
    } else {
      await user.update({ facebook_id: profile.id });
    }
    return done(null, user);
  } catch (e) { return done(e, null); }
}));

module.exports = passport;
