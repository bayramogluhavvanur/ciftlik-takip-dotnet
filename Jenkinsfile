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
                withCredentials([string(credentialsId: 'ciftlik-pg-sifre', variable: 'PG_SIFRE')]) {
                    sh '''
                        docker run --rm \
                            --volumes-from jenkins \
                            -w "$PWD" \
                            --network ciftlik-takip-dotnet_default \
                            -e ConnectionStrings__Varsayilan="Host=postgres;Port=5432;Database=ciftlik;Username=ciftlik;Password=$PG_SIFRE" \
                            -e ConnectionStrings__Redis="redis:6379" \
                            -e Jwt__Key="ci-test-icin-en-az-32-karakterlik-anahtar-12345" \
                            mcr.microsoft.com/dotnet/sdk:11.0 \
                            dotnet test tests-api
                    '''
                }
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