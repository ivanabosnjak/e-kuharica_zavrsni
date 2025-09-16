const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig, { env }) => {
      // Samo za production build (npm run build)
      if (env === 'production') {
        
        // Dodajemo contenthash za bolje cache-iranje
        webpackConfig.output.filename = '[name].[contenthash:8].js';
        webpackConfig.output.chunkFilename = '[name].[contenthash:8].chunk.js';
        
        // Optimizujemo kako webpack dijeli kod
        webpackConfig.optimization.splitChunks = {
          chunks: 'all',
          minSize: 20000,     // Minimalno 20KB (smanjeno sa default 30KB)
          maxSize: 244000,    // Maksimalno 244KB (umjesto tvog 50KB)
          minChunks: 1,       // Minimalno korištenje
          maxAsyncRequests: 30,
          maxInitialRequests: 30,
          
          cacheGroups: {
            // Core React (najvažnije, učitava se prvo)
            react: {
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              name: 'react',
              priority: 30,
              chunks: 'all',
              enforce: true, // Forsiraj kreiranje ovog chunk-a
            },
            
            // React Router
            router: {
              test: /[\\/]node_modules[\\/](react-router|react-router-dom|history)[\\/]/,
              name: 'router',
              priority: 25,
              chunks: 'all',
            },
            
            // Supabase (tvoje API pozive)
            supabase: {
              test: /[\\/]node_modules[\\/](@supabase|supabase)[\\/]/,
              name: 'supabase',
              priority: 20,
              chunks: 'all',
            },
            
            // MUI - podjeli na manje dijelove jer je veliki
            muiCore: {
              test: /[\\/]node_modules[\\/]@mui[\\/](material|system)[\\/]/,
              name: 'mui-core',
              priority: 18,
              chunks: 'all',
            },
            
            muiIcons: {
              test: /[\\/]node_modules[\\/]@mui[\\/]icons-material[\\/]/,
              name: 'mui-icons',
              priority: 17,
              chunks: 'all',
            },
            
            // React Icons
            icons: {
              test: /[\\/]node_modules[\\/]react-icons[\\/]/,
              name: 'react-icons',
              priority: 15,
              chunks: 'all',
            },
            
            // React Slick (vidim da koristiš carousel)
            carousel: {
              test: /[\\/]node_modules[\\/](react-slick|slick-carousel)[\\/]/,
              name: 'carousel',
              priority: 12,
              chunks: 'all',
            },
            
            // React Helmet
            helmet: {
              test: /[\\/]node_modules[\\/](react-helmet|react-helmet-async)[\\/]/,
              name: 'helmet',
              priority: 10,
              chunks: 'all',
            },
            
            // Utilities (lodash, date-fns, itd.)
            utils: {
              test: /[\\/]node_modules[\\/](lodash|date-fns|moment|dayjs)[\\/]/,
              name: 'utils',
              priority: 8,
              chunks: 'all',
            },
            
            // Sve ostale biblioteke
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendor',
              priority: 5,
              chunks: 'all',
              reuseExistingChunk: true,
            },
            
            // Default grupa za tvoj kod
            default: {
              minChunks: 2,
              priority: 1,
              reuseExistingChunk: true,
            },
          },
        };

        // Dodajemo runtime chunk za bolje cache-iranje
        webpackConfig.optimization.runtimeChunk = {
          name: 'runtime',
        };
        
        // Optimizujemo module concatenation
        webpackConfig.optimization.concatenateModules = true;
        
        // Dodajemo source maps optimizaciju
        webpackConfig.devtool = 'source-map';
        
        // Optimizacija za produkciju
        webpackConfig.optimization.minimize = true;
      }
      
      return webpackConfig;
    },
    
    // Dodajemo alias-e za lakši import
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@hooks': path.resolve(__dirname, 'src/hooks'),
    }
  },
  
  // Babel optimizacija
  babel: {
    plugins: [
      // Tree shaking za MUI
      [
        'babel-plugin-import',
        {
          libraryName: '@mui/material',
          libraryDirectory: '',
          camel2DashComponentName: false,
        },
      ],
      // Optimizacija za produkciju
      ...(process.env.NODE_ENV === 'production' ? [
        ['transform-remove-console', { exclude: ['error', 'warn'] }],
      ] : []),
    ],
  },
  
  // DevServer optimizacija za development
  devServer: {
    compress: true,
    hot: true,
    client: {
      overlay: false, // Ukloni error overlay u development-u
    },
  },
};