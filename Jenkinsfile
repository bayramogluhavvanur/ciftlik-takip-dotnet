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

        stage('2. Backend ve Frontend Derleme (Docker)') {
            steps {
                sh 'docker compose build'
            }
        }

        stage('3. Yayınlama (Deploy)') {
            steps {
                sh 'docker compose up -d'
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