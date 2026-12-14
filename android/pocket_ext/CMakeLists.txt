cmake_minimum_required(VERSION 3.22)
project(ds2_pocket_ext LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(ds2_pocket_ext SHARED
    src/ds2_pocket_ext.cpp
)

target_compile_options(ds2_pocket_ext PRIVATE
    -O2
    -Wall
    -Wextra
    -fvisibility=hidden
)

target_link_options(ds2_pocket_ext PRIVATE
    -Wl,--gc-sections
    -Wl,--strip-all
)

find_library(LOG_LIB log REQUIRED)
target_link_libraries(ds2_pocket_ext PRIVATE ${LOG_LIB})
