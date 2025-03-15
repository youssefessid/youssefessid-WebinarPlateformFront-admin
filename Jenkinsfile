pipeline {
    agent any 
    
    tools {
        nodejs 'Node-Home'
    }
    
    environment {
        SONARQUBE_Server = 'SonarQube-Server'
        DOCKER_IMAGE = 'webinar-platform-frontend:latest'
        DOCKER_VOLUME = '/app/node_modules'
    }
    
    stages {
        stage('Checkout') {
            steps {
                git branch: 'develop', credentialsId: 'git-cred', url: 'https://github.com/Talan-PFE2025/WebinarPlateformFront-admin.git'
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    sh 'npm install --legacy-peer-deps'
                }
            }
        }
        
        stage('Build') {
            steps {
                script {
                    sh 'npm run build'
                }
            }
        }
        
        stage('SonarQube Analysis') {
            steps {
                withCredentials([string(credentialsId: 'Sonar_Token', variable: 'Sonar_Token')]) {
                    withSonarQubeEnv('SonarQube-Server') {
                        sh '''
                        npx sonar-scanner \
                          -Dsonar.projectKey=WebinarPlateformFront \
                          -Dsonar.projectName="WebinarPlateform Frontend" \
                          -Dsonar.projectVersion=1.0 \
                          -Dsonar.sourceEncoding=UTF-8 \
                          -Dsonar.sources=. \
                          -Dsonar.exclusions="node_modules/**, .next/**, coverage/**, public/**" \
                          -Dsonar.host.url=http://192.168.1.6:9000 \
                          -Dsonar.login=$Sonar_Token
                        '''
                    }
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    sh '''
                    docker build -t $DOCKER_IMAGE .
                    '''
                }
            }
        }
        
        stage('Run Docker Container with Volume') {
            steps {
                script {
                    sh '''
                    docker run -d -p 3000:3000 \
                        -v $(pwd)/.next:/app/.next \
                        -v $(pwd)/node_modules:/app/node_modules \
                        $DOCKER_IMAGE
                    '''
                }
            }
        }
    }
    
    post {
        always {
            mail to: 'inesboukhris20@gmail.com',
                 subject: "Status of pipeline: ${currentBuild.fullDisplayName}",
                 body: "${env.BUILD_URL} has result ${currentBuild.result}"
        }
    }
}
