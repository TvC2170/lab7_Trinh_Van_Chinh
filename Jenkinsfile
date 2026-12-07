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
                          cat > "$WORKSPACE/nexus-settings.xml" <<SETTINGS
                          <settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">
                            <servers><server><id>nexus</id><username>${NEXUS_USERNAME}</username><password>${NEXUS_PASSWORD}</password></server></servers>
                          </settings>
                          SETTINGS
                          mvn -B -s "$WORKSPACE/nexus-settings.xml" deploy:deploy-file \
                            -DgroupId=com.devops.lab7 -DartifactId=ci-demo -Dversion=1.0.0-SNAPSHOT \
                            -Dpackaging=jar -Dfile=target/ci-demo-1.0.0-SNAPSHOT.jar -DpomFile=pom.xml \
                            -Durl="$NEXUS_URL/repository/maven-snapshots/" -DrepositoryId=nexus
                          rm -f "$WORKSPACE/nexus-settings.xml"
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
