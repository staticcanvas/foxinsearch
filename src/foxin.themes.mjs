export const foxinThemes = {
    glassmorphism: `
        .theme-section {
            background: #2a2a2a;
            padding: 40px;
            margin-bottom: 60px;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }
        .theme-title {
            color: #fff;
            font-size: 24px;
            margin-bottom: 30px;
            text-align: center;
            font-weight: 600;
            letter-spacing: 1px;
        }
        /* THEME 1: GLASSMORPHISM */
        .glass-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 50%;
            margin: 0 auto;
        }
        .glass-input {
            width: 100%;
            padding: 16px 24px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.2);
            border-radius: 50px;
            color: #fff;
            font-size: 16px;
            outline: none;
            transition: all 0.3s ease;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }
        .glass-input::placeholder {
            color: rgba(255, 255, 255, 0.6);
        }
        .glass-input:focus {
            background: rgba(255, 255, 255, 0.15);
            border-color: rgba(255, 255, 255, 0.4);
            box-shadow: 0 8px 32px rgba(255, 255, 255, 0.1);
        }
        .glass-loader {
            margin-top: 16px;
            padding: 12px 24px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 30px;
            color: #fff;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .glass-loader::before {
            content: '';
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-top-color: #fff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
        .glass-results {
            width: 100%;
            margin-top: 16px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            border: 2px solid rgba(255, 255, 255, 0.2);
            max-height: 400px;
            overflow-y: auto;
        }
        .glass-results-header {
            padding: 16px 24px;
            border-bottom: 2px solid rgba(255, 255, 255, 0.2);
            background: rgba(255, 255, 255, 0.05);
            border-radius: 18px 18px 0 0;
        }
        .glass-results-header p {
            margin: 0;
            color: rgba(255, 255, 255, 0.9);
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .glass-results-list {
            padding: 8px 0;
        }
        .glass-result {
            padding: 20px 24px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            transition: all 0.3s ease;
            cursor: pointer;
        }
        .glass-result:hover {
            background: rgba(255, 255, 255, 0.1);
            padding-left: 32px;
        }
        .glass-result:last-child {
            border-bottom: none;
        }
        .glass-result-title {
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 600;
        }
        .glass-result-title a {
            color: #fff;
            text-decoration: none;
            transition: all 0.3s ease;
        }
        .glass-result-title a:hover {
            text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
        }
        .glass-result-excerpt {
            margin: 0;
            color: rgba(255, 255, 255, 0.8);
            font-size: 14px;
            line-height: 1.6;
        }
        .glass-result mark {
            background: rgba(255, 255, 255, 0.3);
            color: #fff;
            padding: 2px 4px;
            border-radius: 3px;
            font-weight: 600;
        }
    `
    ,
    neonglow: `
        /* THEME 2: NEON GLOW */
        .neon-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 50%;
            margin: 0 auto;
        }
        .neon-input {
            width: 100%;
            padding: 18px 28px;
            background: #0a0a0a;
            border: 3px solid #00ff88;
            border-radius: 12px;
            color: #00ff88;
            font-size: 16px;
            outline: none;
            transition: all 0.3s ease;
            box-shadow: 0 0 20px rgba(0, 255, 136, 0.3),
                        inset 0 0 20px rgba(0, 255, 136, 0.05);
            text-shadow: 0 0 5px rgba(0, 255, 136, 0.5);
        }
        .neon-input::placeholder {
            color: rgba(0, 255, 136, 0.5);
        }
        .neon-input:focus {
            border-color: #00ffff;
            box-shadow: 0 0 40px rgba(0, 255, 255, 0.6),
                        inset 0 0 20px rgba(0, 255, 255, 0.1);
            color: #00ffff;
            text-shadow: 0 0 10px rgba(0, 255, 255, 0.8);
        }
        .neon-loader {
            margin-top: 16px;
            padding: 12px 24px;
            background: #0a0a0a;
            border: 2px solid #ff00ff;
            border-radius: 8px;
            color: #ff00ff;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 0 20px rgba(255, 0, 255, 0.4);
            text-shadow: 0 0 5px rgba(255, 0, 255, 0.8);
        }
        .neon-loader::before {
            content: '';
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255, 0, 255, 0.3);
            border-top-color: #ff00ff;
            border-radius: 50%;
            animation: spin 0.6s linear infinite;
            box-shadow: 0 0 10px #ff00ff;
        }
        .neon-results {
            width: 100%;
            margin-top: 16px;
            background: #0a0a0a;
            border: 3px solid #00ff88;
            border-radius: 12px;
            max-height: 400px;
            overflow-y: auto;
            box-shadow: 0 0 20px rgba(0, 255, 136, 0.3);
        }
        .neon-results-header {
            padding: 16px 24px;
            border-bottom: 2px solid #00ff88;
            background: rgba(0, 255, 136, 0.05);
        }
        .neon-results-header p {
            margin: 0;
            color: #00ff88;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            text-shadow: 0 0 5px rgba(0, 255, 136, 0.5);
        }
        .neon-results-list {
            padding: 8px 0;
        }
        .neon-result {
            padding: 20px 24px;
            border-bottom: 1px solid rgba(0, 255, 136, 0.2);
            transition: all 0.3s ease;
            cursor: pointer;
        }
        .neon-result:hover {
            background: rgba(0, 255, 136, 0.1);
            text-shadow: 0 0 5px rgba(0, 255, 136, 0.8);
            box-shadow: inset 0 0 20px rgba(0, 255, 136, 0.1);
        }
        .neon-result:last-child {
            border-bottom: none;
        }
        .neon-result-title {
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 600;
        }
        .neon-result-title a {
            color: #00ff88;
            text-decoration: none;
            transition: all 0.3s ease;
        }
        .neon-result-title a:hover {
            color: #00ffff;
            text-shadow: 0 0 10px rgba(0, 255, 255, 0.8);
        }
        .neon-result-excerpt {
            margin: 0;
            color: rgba(0, 255, 136, 0.8);
            font-size: 14px;
            line-height: 1.6;
        }
        .neon-result mark {
            background: rgba(0, 255, 136, 0.2);
            color: #00ffff;
            padding: 2px 4px;
            border-radius: 3px;
            border: 1px solid rgba(0, 255, 255, 0.3);
            font-weight: 600;
            box-shadow: 0 0 5px rgba(0, 255, 255, 0.3);
        }
    `,
    gradientmodern: `
/* THEME 3: GRADIENT MODERN */
        .gradient-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 50%;
            margin: 0 auto;
        }
        .gradient-input-wrapper {
            width: 100%;
            position: relative;
            padding: 3px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
            border-radius: 50px;
            background-size: 200% 200%;
            animation: gradientShift 3s ease infinite;
        }
        .gradient-input {
            width: 100%;
            padding: 16px 24px 16px 52px;
            background: #fff;
            border: none;
            border-radius: 50px;
            color: #333;
            font-size: 16px;
            outline: none;
            transition: all 0.3s ease;
        }
        .gradient-input::placeholder {
            color: #999;
        }
        .gradient-icon {
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            width: 20px;
            height: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 12px;
            z-index: 1;
        }
        .gradient-loader {
            margin-top: 16px;
            padding: 14px 28px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 30px;
            color: #fff;
            font-size: 14px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
        }
        .gradient-loader::before {
            content: '';
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-top-color: #fff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
        .gradient-results {
            width: 100%;
            margin-top: 16px;
            background: #fff;
            border-radius: 20px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            max-height: 400px;
            overflow-y: auto;
        }
        .gradient-results-header {
            padding: 16px 24px;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
            border-radius: 20px 20px 0 0;
            border-bottom: 2px solid #f0f0f0;
        }
        .gradient-results-header p {
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .gradient-results-list {
            padding: 8px 0;
        }
        .gradient-result {
            padding: 20px 24px;
            border-bottom: 1px solid #f0f0f0;
            transition: all 0.3s ease;
            cursor: pointer;
        }
        .gradient-result:hover {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
            padding-left: 32px;
        }
        .gradient-result:last-child {
            border-bottom: none;
        }
        .gradient-result-title {
            margin: 0 0 8px 0;
            font-size: 18px;
            font-weight: 600;
        }
        .gradient-result-title a {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            text-decoration: none;
            transition: all 0.3s ease;
        }
        .gradient-result-title a:hover {
            background: linear-gradient(135deg, #764ba2 0%, #f093fb 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        .gradient-result-excerpt {
            margin: 0;
            color: #666;
            font-size: 14px;
            line-height: 1.6;
        }
        .gradient-result mark {
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
            color: #667eea;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
        }
    `
}