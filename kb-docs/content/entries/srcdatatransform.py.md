# src/data/transform.py

## src/data/transform.py

### 用途

This module provides essential data transformation utilities for preprocessing numerical datasets within the machine learning pipeline. It specifically handles feature scaling to ensure that algorithms converge faster and perform better by removing the scale disparity between features. The core functionality includes implementing standard scaling techniques such as Min-Max normalization and Z-score standardization. By centralizing these operations, the module ensures consistency across different training runs and simplifies the integration of new data sources. It also handles edge cases like missing values by either imputing them or raising specific errors, depending on the configuration. This is crucial for maintaining the integrity of the dataset before it enters the model training phase, preventing skewness caused by outliers or differing units of measurement. Furthermore, the module is designed to be highly modular, allowing data scientists to easily swap out scaling methods without rewriting the entire preprocessing logic. It supports both in-place modifications and the creation of new data objects, providing flexibility for memory-constrained environments. The implementation is optimized for performance, leveraging vectorized operations where possible to handle large datasets efficiently. It also includes logging capabilities to track transformations applied to the data, which is vital for reproducibility and debugging in production systems. The module strictly adheres to the schema required by the downstream estimator, ensuring that the output format is always compatible.

### 参数

- **data**（list[float]）：The input dataset containing numerical values to be transformed. This list represents a single feature or a flattened multi-dimensional array. It must contain only numeric types (integers or floats) to allow mathematical operations. If the list is empty, the function will return an empty list immediately without raising an error, ensuring idempotency for empty inputs. The values can be positive, negative, or zero.
- **method**（str）：The scaling algorithm to be applied to the dataset. Supported values include 'minmax' for Min-Max scaling which scales values to a range of [0, 1], and 'zscore' for Z-score standardization which centers the data around 0 with a standard deviation of 1. If an unsupported method is provided, the function raises a ValueError to prevent silent failures and ensure the user is aware of invalid configurations.
- **inplace**（bool）：A flag indicating whether the transformation should modify the original list object or return a new list. If True, the original list is modified directly, which can save memory but risks side effects if the original data is needed later. If False, a new list is created and returned, leaving the original data untouched. This parameter is crucial for managing memory usage in large-scale data processing pipelines.

### 边界

Input list is empty: returns empty list immediately.
Method is not 'minmax' or 'zscore': raises ValueError.
List contains non-numeric types (e.g., strings): raises TypeError.
List contains NaN or Inf values: raises ValueError as scaling is undefined.
Inplace is True but data is a tuple (immutable): raises TypeError.

### 示例