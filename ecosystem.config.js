module.exports = {
  apps: [
    {
      name: '70v7-staging',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: '/var/www/70v7-staging',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
    },
    {
      name: '70v7',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: '/var/www/70v7',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
