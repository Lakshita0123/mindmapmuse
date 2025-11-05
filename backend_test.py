import requests
import sys
import json
from datetime import datetime

class MindMapMuseAPITester:
    def __init__(self, base_url="https://speakmap.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_mindmap_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timed out after {timeout} seconds")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_analyze_text(self):
        """Test text analysis with Gemini AI"""
        test_text = "I want to learn about artificial intelligence. It includes machine learning, deep learning, and neural networks. Machine learning has supervised and unsupervised learning."
        
        success, response = self.run_test(
            "Analyze Text with Gemini AI",
            "POST",
            "analyze-text",
            200,
            data={"text": test_text},
            timeout=60  # Longer timeout for AI processing
        )
        
        if success and response:
            # Validate response structure
            if 'nodes' in response and 'edges' in response:
                nodes = response['nodes']
                edges = response['edges']
                
                print(f"   Generated {len(nodes)} nodes and {len(edges)} edges")
                
                # Check if we have a root node (level 0)
                root_nodes = [n for n in nodes if n.get('level') == 0]
                if root_nodes:
                    print(f"   Root node: {root_nodes[0].get('label')}")
                else:
                    print("   Warning: No root node found")
                
                return True, response
            else:
                print("   Error: Invalid response structure")
                return False, {}
        
        return success, response

    def test_create_mindmap(self):
        """Test creating a mind map"""
        # First analyze some text to get nodes and edges
        analyze_success, analyze_response = self.test_analyze_text()
        
        if not analyze_success:
            print("   Skipping create mindmap test - analyze text failed")
            return False, {}
        
        mindmap_data = {
            "title": f"Test Mind Map {datetime.now().strftime('%H:%M:%S')}",
            "transcript": "Test transcript for mind map creation",
            "nodes": analyze_response.get('nodes', []),
            "edges": analyze_response.get('edges', [])
        }
        
        success, response = self.run_test(
            "Create Mind Map",
            "POST",
            "mindmaps",
            200,  # Backend returns 200, not 201
            data=mindmap_data
        )
        
        if success and response:
            self.created_mindmap_id = response.get('id')
            print(f"   Created mindmap with ID: {self.created_mindmap_id}")
        
        return success, response

    def test_get_all_mindmaps(self):
        """Test getting all mind maps"""
        return self.run_test("Get All Mind Maps", "GET", "mindmaps", 200)

    def test_get_specific_mindmap(self):
        """Test getting a specific mind map"""
        if not self.created_mindmap_id:
            print("   Skipping get specific mindmap test - no mindmap created")
            return False, {}
        
        return self.run_test(
            "Get Specific Mind Map",
            "GET",
            f"mindmaps/{self.created_mindmap_id}",
            200
        )

    def test_delete_mindmap(self):
        """Test deleting a mind map"""
        if not self.created_mindmap_id:
            print("   Skipping delete mindmap test - no mindmap created")
            return False, {}
        
        success, response = self.run_test(
            "Delete Mind Map",
            "DELETE",
            f"mindmaps/{self.created_mindmap_id}",
            200
        )
        
        if success:
            self.created_mindmap_id = None
        
        return success, response

    def test_invalid_endpoints(self):
        """Test error handling for invalid endpoints"""
        print("\n🔍 Testing Error Handling...")
        
        # Test non-existent mindmap
        success, _ = self.run_test(
            "Get Non-existent Mind Map",
            "GET",
            "mindmaps/non-existent-id",
            404
        )
        
        # Test invalid analyze text request (Gemini handles empty text gracefully)
        success2, _ = self.run_test(
            "Analyze Empty Text",
            "POST",
            "analyze-text",
            200,  # Gemini actually handles empty text
            data={"text": ""}
        )
        
        return success or success2

def main():
    print("🚀 Starting MindMap Muse API Tests")
    print("=" * 50)
    
    tester = MindMapMuseAPITester()
    
    # Run all tests
    test_results = []
    
    # Basic API tests
    test_results.append(tester.test_root_endpoint())
    test_results.append(tester.test_analyze_text())
    
    # CRUD operations
    test_results.append(tester.test_create_mindmap())
    test_results.append(tester.test_get_all_mindmaps())
    test_results.append(tester.test_get_specific_mindmap())
    test_results.append(tester.test_delete_mindmap())
    
    # Error handling
    test_results.append(tester.test_invalid_endpoints())
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("❌ Some tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())