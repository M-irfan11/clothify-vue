module.exports = {
  devServer: {
    host: '127.0.0.1',
    port: 8081,
    proxy: {
      '/api': {
        target: process.env.LARAVEL_API_URL || 'http://localhost:8000',
        changeOrigin: false
      }
    }
  }
} 