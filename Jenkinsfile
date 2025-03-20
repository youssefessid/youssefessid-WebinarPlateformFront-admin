pipeline {
    agent any 
    
    tools {
        nodejs 'Node-Home'
    }
    
    environment {
        SONARQUBE_Server = 'SonarQube-Server'
        DOCKER_IMAGE = 'webinar-platform-frontend'
        DOCKER_VOLUME = 'webinar_data' 
        CONTAINER_NAME = 'webinar-frontend'
    }
    
    stages {
        stage('Git Checkout') {
            steps {
                cleanWs()  // Clean the workspace before checkout
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/develop']],
                    userRemoteConfigs: [[
                        url: 'https://github.com/Talan-PFE2025/WebinarPlateformFront-admin.git',
                        credentialsId: 'git-cred'
                    ]],
                    poll: true  // Ensure Jenkins polls the repository for changes
                ])
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    sh 'rm -rf node_modules package-lock.json && npm install'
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
                          -Dsonar.host.url=http://192.168.1.12:9000 \
                          -Dsonar.login=$Sonar_Token
                        '''
                    }
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    env.IMAGE_TAG = "webinar-platform-frontend:${BUILD_NUMBER}"
                    env.LATEST_TAG = "webinar-platform-frontend:latest"
                    // Build the image with a unique tag and also tag it as latest
                    sh '''
                    docker build -t $IMAGE_TAG .
                    docker tag $IMAGE_TAG $LATEST_TAG
                    '''
                }
            }
        }
        
        stage('Run Docker Container') {
            steps {
                script {
                    // Stop and remove the old container if it exists
                    sh '''
                    docker stop $CONTAINER_NAME || true
                    docker rm $CONTAINER_NAME || true
                    '''
                    
                    // Run the container using the latest image tag
                    sh '''
                    docker run -d --name $CONTAINER_NAME -p 3000:3000 -v $DOCKER_VOLUME:/app/.next $LATEST_TAG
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
