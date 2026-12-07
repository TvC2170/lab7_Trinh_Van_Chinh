pipeline {
    agent any

    environment {
        NEXUS_URL = 'http://lab7-nexus:8081'
        SONAR_HOST_URL = 'http://lab7-sonarqube:9000'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'STEP 1/6: CHECKOUT'
                checkout scm
            }
        }
        stage('Build') {
            steps {
                echo 'STEP 2/6: BUILD'
                dir('sample-java-app') { sh 'mvn -B clean compile' }
            }
        }
        stage('Test') {
            steps {
                echo 'STEP 3/6: TEST'
                dir('sample-java-app') { sh 'mvn -B test' }
            }
            post {
                success { dir('sample-java-app') { junit 'target/surefire-reports/*.xml' } }
            }
        }
        stage('SonarQube Analysis') {
            steps {
                echo 'STEP 4/6: SONARQUBE ANALYSIS'
                withCredentials([string(credentialsId: 'sonarqube-token', variable: 'SONAR_TOKEN')]) {
                    dir('sample-java-app') {
                        sh '''mvn -B sonar:sonar \
                          -Dsonar.host.url="$SONAR_HOST_URL" \
                          -Dsonar.projectKey=devops-lab7 \
                          -Dsonar.projectName="DevOps Lab 7 CI Demo" \
                          -Dsonar.token="$SONAR_TOKEN"'''
                    }
                }
            }
        }
        stage('Package') {
            steps {
                echo 'STEP 5/6: PACKAGE AND ARCHIVE'
                dir('sample-java-app') {
                    sh 'mvn -B package -DskipTests'
                    archiveArtifacts artifacts: 'target/*.jar', fingerprint: true
                }
            }
        }
        stage('Publish to Nexus') {
            steps {
                echo 'STEP 6/6: PUBLISH TO NEXUS'
                withCredentials([usernamePassword(credentialsId: 'nexus-credentials', usernameVariable: 'NEXUS_USERNAME', passwordVariable: 'NEXUS_PASSWORD')]) {
                    dir('sample-java-app') {
                        sh '''
                          curl --fail --silent --show-error -u "${NEXUS_USERNAME}:${NEXUS_PASSWORD}" \
                            -X POST "$NEXUS_URL/service/rest/v1/components?repository=maven-snapshots" \
                            -F 'maven2.groupId=com.devops.lab7' -F 'maven2.artifactId=ci-demo' \
                            -F 'maven2.version=1.0.0-SNAPSHOT' -F 'maven2.generate-pom=true' \
                            -F 'maven2.asset1=@target/ci-demo-1.0.0-SNAPSHOT.jar' \
                            -F 'maven2.asset1.extension=jar'
                        '''
                    }
                }
            }
        }
    }

    post {
        success { echo 'PIPELINE SUCCESS — all six CI stages passed.' }
        failure { echo 'PIPELINE FAILED — review the console output.' }
        always { echo "Pipeline completed in ${currentBuild.duration} ms." }
    }
}
