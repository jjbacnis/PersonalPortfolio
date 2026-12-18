const express = require('express');
var createError = require('http-errors');
var logger = require('morgan');
var cors = require('cors');

// Import routers
var indexRouter = require('../app/routers/indexRouter.js');
var referencesRouter = require('../app/routers/referencesRouter.js');
var projectsRouter = require('../app/routers/projectsRouter.js');
var servicesRouter = require('../app/routers/servicesRouter.js');
var usersRouter = require('../app/routers/usersRouter.js');
var authRouter = require('../app/routers/auth.js');
var imagesRouter = require('../app/routers/imagesRouter.js');

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://jbsdomain.onrender.com'
}));
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Routes
app.get('/', indexRouter);
app.use('/api/references', referencesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/users', usersRouter);
app.use('/api/auth', authRouter);
app.use('/api/images', imagesRouter);


// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {

  // render the error json
  res.status(err.status || 500);
  res.json(
    {
      success: false,
      message: err.message
    }
  );
});

module.exports = app;