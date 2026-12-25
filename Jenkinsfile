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
        stage('3. API Testleri (xUnit)') {
            steps {
              sh ''' docker run --rm --network ciftlik-takip-dotnet_default \
                 -v "$PWD":/src -w /src \
                 -e ConnectionStrings__DefaultConnection="Host=postgres;Port=5432;Database=ciftlik;Username=ciftlik;Password=$POSTGRES_PASSWORD" \
                 mcr.microsoft.com/dotnet/sdk:11.0 \
                 dotnet test tests-api
        '''
    }
}

        stage('4. Yayınlama (Deploy)') {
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