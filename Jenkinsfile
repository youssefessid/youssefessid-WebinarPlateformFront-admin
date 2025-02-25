pipeline {
    agent any 
    
    tools {
        nodejs 'Node-Home'
    }
    
    environment {
        SONARQUBE_Server = 'SonarQube-Server'
    }
    
    stages {
        stage('Checkout') {
            steps {
                git branch: 'Feature-create-jenkinsfile', credentialsId: 'git-cred', url: 'https://github.com/Talan-PFE2025/WebinarPlateformFront.git'
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    sh 'npm install'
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
        
        stage('SonarQube') {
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
                          -Dsonar.host.url=http://10.71.0.96:9000 \
                          -Dsonar.login=$Sonar_Token
                        '''
                    }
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
