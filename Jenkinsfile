pipeline {
    agent any

    environment {
        COMPOSE_PROJECT_NAME = 'ciftlik-takip-dotnet'
    }

    stages {
        stage('1. Kod Çekme (Checkout)') {
            steps {
                checkout scm
            }
        }

        stage('2. Backend Derleme (.NET API)') {
            steps {
                dir('api') {
                    sh 'dotnet restore'
                    sh 'dotnet build -c Release --no-restore'
                }
            }
        }

        stage('3. Frontend Derleme (Angular)') {
            steps {
                dir('web') {
                    sh 'npm ci --legacy-peer-deps --fetch-retries=5 --fetch-timeout=600000 --maxsockets=3'
                    sh  'npm run build'
                }
            }
        }

        stage('4. Docker Build ve Yayınlama') {
            steps {
                sh 'docker compose up -d --build'
                sh 'docker compose ps'
            }
        }
    }

    post {
        success {
            echo 'Pipeline başarıyla tamamlandı: API (5080) ve Web (4200) yayında.'
        }
        failure {
            echo 'Pipeline sırasında hata oluştu. İlgili adımın loglarını kontrol edin.'
        }
    }
}