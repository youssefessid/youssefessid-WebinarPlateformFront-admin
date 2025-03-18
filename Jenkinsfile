pipeline {
    agent any 
    
    tools {
        nodejs 'Node-Home'
    }
    
    environment {
        SONARQUBE_SERVER = 'SonarQube-Server'
        DOCKER_IMAGE = 'webinar-platform-frontend'
        DOCKER_VOLUME = 'webinar_data' // Persistent volume
        CONTAINER_NAME = 'webinar-frontend'
    }
    
    stages {
        stage('Checkout') {
            steps {
                script {
                    env.BRANCH_NAME = sh(script: "git rev-parse --abbrev-ref HEAD", returnStdout: true).trim()
                    echo "Current branch: ${env.BRANCH_NAME}"
                }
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
                    withSonarQubeEnv('SonarQUBE-Server') {
                        sh '''
                        npx sonar-scanner \
                          -Dsonar.projectKey=WebinarPlateformFront \
                          -Dsonar.projectName="WebinarPlateform Frontend" \
                          -Dsonar.projectVersion=1.0 \
                          -Dsonar.sourceEncoding=UTF-8 \
                          -Dsonar.sources=. \
                          -Dsonar.exclusions="node_modules/**, .next/**, coverage/**, public/**" \
                          -Dsonar.host.url=http://10.71.0.5:9000 \
                          -Dsonar.login=$Sonar_Token
                        '''
                    }
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    env.IMAGE_TAG = "${DOCKER_IMAGE}:${BUILD_NUMBER}"
                    env.LATEST_TAG = "${DOCKER_IMAGE}:latest"

                    sh '''
                    docker build -t $IMAGE_TAG -t $LATEST_TAG .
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

                    // Remove old images (except the latest)
                    sh '''
                    docker images --format '{{.Repository}}:{{.Tag}} {{.ID}}' | grep 'webinar-platform-frontend' | awk '$1 !~ /latest/ { print $2 }' | xargs -r docker rmi -f
                    '''

                    // Run the new container with the latest built image
                    sh '''
                    docker run -d --name $CONTAINER_NAME -p 3000:3000 \
                        -v $DOCKER_VOLUME:/app/.next \
                        $IMAGE_TAG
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
