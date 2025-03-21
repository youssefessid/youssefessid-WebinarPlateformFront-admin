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
        GIT_BRANCH = 'develop'
    }
    
    stages {
        stage('Git Checkout') {
            steps {
                cleanWs()  // Clean the workspace
                echo "Checking out branch: ${env.GIT_BRANCH}"
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: "*/${env.GIT_BRANCH}"]],
                    userRemoteConfigs: [[
                        url: 'https://github.com/Talan-PFE2025/WebinarPlateformFront-admin.git',
                        credentialsId: 'git-cred'
                    ]],
                    extensions: [[$class: 'CleanBeforeCheckout']],
                    poll: true  // Ensure Jenkins polls for changes
                ])
                sh 'git log -1'  // Print the latest commit hash
                sh 'git status'  // Check git status
                sh 'echo "Last commit date: $(git show -s --format=%ci)"'  // Show commit date
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    echo "Installing dependencies..."
                    sh 'rm -rf node_modules package-lock.json && npm install'
                }
            }
        }
        
        stage('Build') {
            steps {
                script {
                    echo "Building application..."
                    sh 'npm run build'
                }
            }
        }
        
        stage('SonarQube Analysis') {
            steps {
                echo "Running SonarQube analysis..."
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
        
        stage('Docker Cleanup') {
            steps {
                script {
                    echo "Cleaning up Docker resources..."
                    sh '''
                    docker stop ${CONTAINER_NAME} || true
                    docker rm ${CONTAINER_NAME} || true
                    docker image rm ${DOCKER_IMAGE}:latest || true
                    '''
                }
            }
        }
        
        stage('Docker Build') {
            steps {
                script {
                    echo "Building Docker image..."
                    env.IMAGE_TAG = "${DOCKER_IMAGE}:${BUILD_NUMBER}"
                    env.LATEST_TAG = "${DOCKER_IMAGE}:latest"
                    sh '''
                    docker build --no-cache -t ${IMAGE_TAG} .
                    docker tag ${IMAGE_TAG} ${LATEST_TAG}
                    '''
                }
            }
        }
        
        stage('Clean Volume Data') {
            steps {
                script {
                    echo "Cleaning volume data to ensure fresh deployment..."
                    sh '''
                    # Create temporary container to clean volume
                    docker run --rm -v ${DOCKER_VOLUME}:/data alpine:latest sh -c "rm -rf /data/* || true"
                    '''
                }
            }
        }
        
        stage('Run Docker Container') {
            steps {
                script {
                    echo "Starting container with fresh image..."
                    sh '''
                    docker run -d --name ${CONTAINER_NAME} \
                      -p 3000:3000 \
                      -v ${DOCKER_VOLUME}:/app/data \
                      --restart unless-stopped \
                      ${LATEST_TAG}
                    '''
                    
                    // Verify container is running
                    sh 'docker ps | grep ${CONTAINER_NAME} || (echo "Container failed to start" && exit 1)'
                }
            }
        }
    }
    
    post {
        success {
            echo "Build succeeded! Container is running with the latest code."
            mail to: 'inesboukhris20@gmail.com',
                 subject: "SUCCESS: Pipeline ${currentBuild.fullDisplayName}",
                 body: "Your build ${env.BUILD_URL} completed successfully.\n\nNew version deployed: ${DOCKER_IMAGE}:${BUILD_NUMBER}"
        }
        failure {
            echo "Build failed!"
            mail to: 'inesboukhris20@gmail.com',
                 subject: "FAILED: Pipeline ${currentBuild.fullDisplayName}",
                 body: "Your build ${env.BUILD_URL} failed.\n\nPlease check the logs for details."
        }
        always {
            echo "Cleaning workspace..."
            cleanWs()
        }
    }
}
