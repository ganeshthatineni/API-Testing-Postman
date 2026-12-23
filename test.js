const newman = require('newman');
const server = require('./server')();
server.listen(0, '127.0.0.1', () => {
  newman.run({
    collection: require('./registration.postman_collection.json'),
    envVar: [{key:'baseUrl', value:'http://127.0.0.1:' + server.address().port}],
    reporters: ['cli','junit'],
    reporter: {junit:{export:'report.xml'}},
    timeoutRequest: 5000,
    color: 'off'
  }, (err, summary) => {
    server.close();
    if (err) console.error(err);
    if (err || summary.run.failures.length || summary.run.stats.assertions.total !== 42)
      process.exitCode = 1;
  });
});
